/// <reference lib="webworker" />

export type ImageOperation =
  | 'compress'
  | 'resize'
  | 'crop'
  | 'convert'
  | 'rotate'
  | 'flip'
  | 'watermark'
  | 'blur'
  | 'grayscale';

export type ImageWorkerOptions = {
  operation: ImageOperation;
  width?: number;
  height?: number;
  mode?: 'fit' | 'fill' | 'exact';
  x?: number;
  y?: number;
  cropWidth?: number;
  cropHeight?: number;
  angle?: number;
  direction?: 'horizontal' | 'vertical';
  text?: string;
  opacity?: number;
  blurRadius?: number;
  outputType?: 'image/png' | 'image/jpeg' | 'image/webp';
  quality?: number;
  background?: string;
};

type WorkerRequest = {
  id: string;
  file: File;
  options: ImageWorkerOptions;
};

type WorkerResponse =
  | { id: string; type: 'progress'; progress: number }
  | { id: string; type: 'success'; blob: Blob }
  | { id: string; type: 'error'; error: string };

const scope = self as unknown as DedicatedWorkerGlobalScope;

const post = (message: WorkerResponse) => scope.postMessage(message);

function fitDimensions(width: number, height: number, maxWidth: number, maxHeight: number) {
  const ratio = Math.min(maxWidth / width, maxHeight / height, 1);
  return { width: Math.max(1, Math.round(width * ratio)), height: Math.max(1, Math.round(height * ratio)) };
}

function drawCover(
  context: OffscreenCanvasRenderingContext2D,
  image: ImageBitmap,
  width: number,
  height: number,
) {
  const ratio = Math.max(width / image.width, height / image.height);
  const sourceWidth = width / ratio;
  const sourceHeight = height / ratio;
  const sourceX = (image.width - sourceWidth) / 2;
  const sourceY = (image.height - sourceHeight) / 2;
  context.drawImage(image, sourceX, sourceY, sourceWidth, sourceHeight, 0, 0, width, height);
}

async function processImage(file: File, options: ImageWorkerOptions): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  let width = bitmap.width;
  let height = bitmap.height;

  if (options.operation === 'resize') {
    const targetWidth = Math.max(1, options.width ?? bitmap.width);
    const targetHeight = Math.max(1, options.height ?? bitmap.height);
    if (options.mode === 'exact') {
      width = targetWidth;
      height = targetHeight;
    } else if (options.mode === 'fill') {
      width = targetWidth;
      height = targetHeight;
    } else {
      const fitted = fitDimensions(bitmap.width, bitmap.height, targetWidth, targetHeight);
      width = fitted.width;
      height = fitted.height;
    }
  } else if (options.operation === 'crop') {
    width = Math.max(1, Math.min(options.cropWidth ?? bitmap.width, bitmap.width - (options.x ?? 0)));
    height = Math.max(1, Math.min(options.cropHeight ?? bitmap.height, bitmap.height - (options.y ?? 0)));
  }

  const canvas = new OffscreenCanvas(width, height);
  const context = canvas.getContext('2d', { alpha: true });
  if (!context) throw new Error('Canvas is not available');

  const outputType = options.outputType ?? file.type;
  if (outputType === 'image/jpeg') {
    context.fillStyle = options.background ?? '#ffffff';
    context.fillRect(0, 0, width, height);
  }

  if (options.operation === 'rotate') {
    const angle = ((options.angle ?? 90) % 360 + 360) % 360;
    if (angle === 90) {
      canvas.width = height;
      canvas.height = width;
      context.translate(canvas.width, 0);
      context.rotate(Math.PI / 2);
      context.drawImage(bitmap, 0, 0);
    } else if (angle === 180) {
      context.translate(width, height);
      context.rotate(Math.PI);
      context.drawImage(bitmap, 0, 0);
    } else if (angle === 270) {
      canvas.width = height;
      canvas.height = width;
      context.translate(0, canvas.height);
      context.rotate(-Math.PI / 2);
      context.drawImage(bitmap, 0, 0);
    }
  } else if (options.operation === 'flip') {
    if (options.direction === 'horizontal') {
      context.translate(width, 0);
      context.scale(-1, 1);
    } else {
      context.translate(0, height);
      context.scale(1, -1);
    }
    context.drawImage(bitmap, 0, 0);
  } else if (options.operation === 'crop') {
    context.drawImage(
      bitmap,
      options.x ?? 0,
      options.y ?? 0,
      width,
      height,
      0,
      0,
      width,
      height,
    );
  } else if (options.operation === 'resize' && options.mode === 'fill') {
    drawCover(context, bitmap, width, height);
  } else {
    context.drawImage(bitmap, 0, 0, width, height);
  }

  if (options.operation === 'watermark' && options.text) {
    const fontSize = Math.max(18, Math.round(width * 0.045));
    context.font = `600 ${fontSize}px Inter, Arial, sans-serif`;
    context.textBaseline = 'bottom';
    context.fillStyle = `rgba(255, 255, 255, ${options.opacity ?? 0.65})`;
    const metrics = context.measureText(options.text);
    const margin = Math.max(12, Math.round(width * 0.025));
    context.fillText(options.text, width - metrics.width - margin, height - margin);
  }

  if (options.operation === 'blur') {
    const blurred = new OffscreenCanvas(width, height);
    const blurredContext = blurred.getContext('2d');
    if (!blurredContext) throw new Error('Canvas is not available');
    blurredContext.fillStyle = options.background ?? '#ffffff';
    blurredContext.fillRect(0, 0, width, height);
    blurredContext.filter = `blur(${Math.max(0, options.blurRadius ?? 8)}px)`;
    blurredContext.drawImage(canvas, 0, 0);
    return blurred.convertToBlob({ type: outputType, quality: options.quality ?? 0.9 });
  }

  if (options.operation === 'grayscale') {
    const grayscale = new OffscreenCanvas(width, height);
    const grayscaleContext = grayscale.getContext('2d');
    if (!grayscaleContext) throw new Error('Canvas is not available');
    grayscaleContext.filter = 'grayscale(1)';
    grayscaleContext.drawImage(canvas, 0, 0);
    return grayscale.convertToBlob({ type: outputType, quality: options.quality ?? 0.92 });
  }

  return canvas.convertToBlob({ type: outputType, quality: options.quality ?? 0.92 });
}

scope.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  const { id, file, options } = event.data;
  try {
    post({ id, type: 'progress', progress: 15 });
    const bitmapReady = createImageBitmap(file, { imageOrientation: 'from-image' });
    await bitmapReady;
    post({ id, type: 'progress', progress: 55 });
    const blob = await processImage(file, options);
    bitmapReady.then((bitmap) => bitmap.close()).catch(() => undefined);
    post({ id, type: 'progress', progress: 90 });
    post({ id, type: 'success', blob });
  } catch (error) {
    post({ id, type: 'error', error: error instanceof Error ? error.message : 'Image processing failed' });
  }
};
