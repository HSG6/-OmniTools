import type { ImageOperation, ImageWorkerOptions } from '@/workers/image.worker';

export type ProcessImageCallbacks = {
  onProgress?: (progress: number) => void;
  signal?: AbortSignal;
};

type WorkerReply =
  | { id: string; type: 'progress'; progress: number }
  | { id: string; type: 'success'; blob: Blob }
  | { id: string; type: 'error'; error: string };

function fitDimensions(width: number, height: number, maxWidth: number, maxHeight: number) {
  const ratio = Math.min(maxWidth / width, maxHeight / height, 1);
  return { width: Math.max(1, Math.round(width * ratio)), height: Math.max(1, Math.round(height * ratio)) };
}

async function processOnMainThread(file: File, options: ImageWorkerOptions): Promise<Blob> {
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

  if (options.operation === 'rotate' && [90, 270].includes(options.angle ?? 90)) {
    [width, height] = [height, width];
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas is not available');

  const outputType = options.outputType ?? file.type;
  if (outputType === 'image/jpeg') {
    context.fillStyle = options.background ?? '#ffffff';
    context.fillRect(0, 0, width, height);
  }

  if (options.operation === 'rotate') {
    const angle = ((options.angle ?? 90) % 360 + 360) % 360;
    if (angle === 90) {
      context.translate(width, 0);
      context.rotate(Math.PI / 2);
      context.drawImage(bitmap, 0, 0);
    } else if (angle === 180) {
      context.translate(width, height);
      context.rotate(Math.PI);
      context.drawImage(bitmap, 0, 0);
    } else {
      context.translate(0, height);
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
    context.drawImage(bitmap, options.x ?? 0, options.y ?? 0, width, height, 0, 0, width, height);
  } else if (options.operation === 'resize' && options.mode === 'fill') {
    const ratio = Math.max(width / bitmap.width, height / bitmap.height);
    const sourceWidth = width / ratio;
    const sourceHeight = height / ratio;
    const sourceX = (bitmap.width - sourceWidth) / 2;
    const sourceY = (bitmap.height - sourceHeight) / 2;
    context.drawImage(bitmap, sourceX, sourceY, sourceWidth, sourceHeight, 0, 0, width, height);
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
    const blurred = document.createElement('canvas');
    blurred.width = width;
    blurred.height = height;
    const blurredContext = blurred.getContext('2d');
    if (!blurredContext) throw new Error('Canvas is not available');
    blurredContext.fillStyle = options.background ?? '#ffffff';
    blurredContext.fillRect(0, 0, width, height);
    blurredContext.filter = `blur(${Math.max(0, options.blurRadius ?? 8)}px)`;
    blurredContext.drawImage(canvas, 0, 0);
    return new Promise((resolve, reject) => {
      blurred.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Could not encode image'))), outputType, options.quality ?? 0.9);
    });
  }

  if (options.operation === 'grayscale') {
    const grayscale = document.createElement('canvas');
    grayscale.width = width;
    grayscale.height = height;
    const grayscaleContext = grayscale.getContext('2d');
    if (!grayscaleContext) throw new Error('Canvas is not available');
    grayscaleContext.filter = 'grayscale(1)';
    grayscaleContext.drawImage(canvas, 0, 0);
    return new Promise((resolve, reject) => {
      grayscale.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Could not encode image'))), outputType, options.quality ?? 0.92);
    });
  }

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Could not encode image'))), outputType, options.quality ?? 0.92);
  });
}

export async function processImage(
  file: File,
  options: ImageWorkerOptions,
  callbacks: ProcessImageCallbacks = {},
): Promise<Blob> {
  if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined') {
    callbacks.onProgress?.(30);
    const blob = await processOnMainThread(file, options);
    callbacks.onProgress?.(100);
    return blob;
  }

  const worker = new Worker(new URL('../workers/image.worker.ts', import.meta.url), { type: 'module' });
  const id = crypto.randomUUID();

  return new Promise<Blob>((resolve, reject) => {
    const abort = () => {
      worker.terminate();
      reject(new DOMException('Operation cancelled', 'AbortError'));
    };
    callbacks.signal?.addEventListener('abort', abort, { once: true });

    worker.onmessage = (event: MessageEvent<WorkerReply>) => {
      const message = event.data;
      if (message.id !== id) return;
      if (message.type === 'progress') callbacks.onProgress?.(message.progress);
      if (message.type === 'success') {
        callbacks.onProgress?.(100);
        worker.terminate();
        callbacks.signal?.removeEventListener('abort', abort);
        resolve(message.blob);
      }
      if (message.type === 'error') {
        worker.terminate();
        callbacks.signal?.removeEventListener('abort', abort);
        reject(new Error(message.error));
      }
    };

    worker.onerror = (event) => {
      worker.terminate();
      callbacks.signal?.removeEventListener('abort', abort);
      reject(new Error(event.message || 'Image worker failed'));
    };

    worker.postMessage({ id, file, options });
  });
}

export type { ImageOperation, ImageWorkerOptions };
