import { useEffect, useMemo, useRef, useState } from 'react';
import { Copy, Eye, Pipette, ScanSearch, WandSparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input, Label, Select, Textarea } from '@/components/ui/Field';
import { FileUploader } from '@/components/tools/FileUploader';
import { ResultPanel } from '@/components/tools/ResultPanel';
import { ProgressIndicator } from '@/components/tools/ProgressIndicator';
import { ErrorMessage } from '@/components/tools/ErrorMessage';
import { processImage, type ImageOperation } from '@/services/imageProcessor';
import { base64ToBytes, bytesToBase64, replaceExtension, textToBlob } from '@/lib/utils';
import type { ToolDefinition, ToolResultFile } from '@/types/tool';

const imageExtensions: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

export function ImageTool({ tool }: { tool: ToolDefinition }) {
  const { t } = useTranslation();
  const [files, setFiles] = useState<File[]>([]);
  const [results, setResults] = useState<ToolResultFile[]>([]);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [quality, setQuality] = useState(80);
  const [targetType, setTargetType] = useState('image/webp');
  const [width, setWidth] = useState(1280);
  const [height, setHeight] = useState(960);
  const [resizeMode, setResizeMode] = useState<'fit' | 'fill' | 'exact'>('fit');
  const [cropX, setCropX] = useState(0);
  const [cropY, setCropY] = useState(0);
  const [cropWidth, setCropWidth] = useState(600);
  const [cropHeight, setCropHeight] = useState(400);
  const [rotation, setRotation] = useState(90);
  const [direction, setDirection] = useState<'horizontal' | 'vertical'>('horizontal');
  const [watermarkText, setWatermarkText] = useState(t('forms.image.defaultWatermark'));
  const [opacity, setOpacity] = useState(65);
  const [blurRadius, setBlurRadius] = useState(8);
  const [base64Input, setBase64Input] = useState('');
  const [base64Preview, setBase64Preview] = useState<string>();
  const [metadata, setMetadata] = useState<Record<string, unknown> | null>(null);
  const [pickedColor, setPickedColor] = useState<{ hex: string; rgb: string; hsl: string } | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const firstFile = files[0];
  const previewUrl = useMemo(() => (firstFile ? URL.createObjectURL(firstFile) : undefined), [firstFile]);

  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  useEffect(() => {
    if (tool.id !== 'color-picker' || !firstFile || !canvasRef.current) return;
    let active = true;
    let bitmap: ImageBitmap | undefined;
    void createImageBitmap(firstFile).then((image) => {
      if (!active || !canvasRef.current) {
        image.close();
        return;
      }
      bitmap = image;
      const canvas = canvasRef.current;
      const maxWidth = 900;
      const scale = Math.min(1, maxWidth / image.width);
      canvas.width = Math.round(image.width * scale);
      canvas.height = Math.round(image.height * scale);
      canvas.getContext('2d')?.drawImage(image, 0, 0, canvas.width, canvas.height);
    });
    return () => {
      active = false;
      bitmap?.close();
    };
  }, [firstFile, tool.id]);

  const resolveOperation = (): ImageOperation => {
    switch (tool.id) {
      case 'image-compressor': return 'compress';
      case 'image-resizer': return 'resize';
      case 'image-cropper': return 'crop';
      case 'image-converter':
      case 'png-to-jpg':
      case 'jpg-to-png':
      case 'webp-converter':
      case 'image-to-webp':
      case 'exif-metadata-remover': return 'convert';
      case 'image-rotator': return 'rotate';
      case 'image-flipper': return 'flip';
      case 'image-watermark': return 'watermark';
      case 'image-blur-tool': return 'blur';
      case 'image-grayscale-converter': return 'grayscale';
      default: return 'compress';
    }
  };

  const resolveOutputType = (file: File) => {
    if (tool.id === 'png-to-jpg') return 'image/jpeg';
    if (tool.id === 'jpg-to-png') return 'image/png';
    if (tool.id === 'webp-converter') return targetType === 'image/jpeg' ? 'image/jpeg' : 'image/png';
    if (tool.id === 'image-to-webp') return 'image/webp';
    if (tool.id === 'image-converter') return targetType;
    return file.type === 'image/png' || file.type === 'image/jpeg' || file.type === 'image/webp' ? file.type : 'image/png';
  };

  const processImageFiles = async () => {
    if (!files.length) {
      setError(t('tool.inputRequired'));
      return;
    }
    setProcessing(true);
    setError('');
    setResults([]);
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const operation = resolveOperation();
      const output: ToolResultFile[] = [];
      for (let index = 0; index < files.length; index += 1) {
        const file = files[index];
        const outputType = resolveOutputType(file);
        const blob = await processImage(
          file,
          {
            operation,
            width,
            height,
            mode: resizeMode,
            x: cropX,
            y: cropY,
            cropWidth,
            cropHeight,
            angle: rotation,
            direction,
            text: watermarkText,
            opacity: opacity / 100,
            blurRadius,
            outputType,
            quality: quality / 100,
            background: '#ffffff',
          },
          {
            signal: controller.signal,
            onProgress: (localProgress) => {
              setProgress(Math.round(((index + localProgress / 100) / files.length) * 100));
            },
          },
        );
        output.push({
          name: replaceExtension(file.name, imageExtensions[outputType] ?? 'png'),
          blob,
          size: blob.size,
          type: blob.type,
        });
      }
      setResults(output);
      setProgress(100);
    } catch (caught) {
      if (!(caught instanceof DOMException && caught.name === 'AbortError')) {
        setError(caught instanceof Error ? caught.message : t('common.error'));
      }
    } finally {
      setProcessing(false);
      abortRef.current = null;
    }
  };

  const convertToBase64 = async () => {
    if (!files[0]) {
      setError(t('tool.inputRequired'));
      return;
    }
    setProcessing(true);
    setError('');
    try {
      const buffer = new Uint8Array(await files[0].arrayBuffer());
      const dataUrl = `data:${files[0].type};base64,${bytesToBase64(buffer)}`;
      const blob = textToBlob(dataUrl);
      setResults([{ name: `${files[0].name}.base64.txt`, blob, size: blob.size, type: blob.type }]);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : t('common.error'));
    } finally {
      setProcessing(false);
    }
  };

  const decodeBase64 = () => {
    setError('');
    try {
      const bytes = base64ToBytes(base64Input);
      if (!bytes.length) throw new Error(t('common.error'));
      const header = base64Input.startsWith('data:') ? base64Input.slice(5, base64Input.indexOf(';')) : 'image/png';
      const blob = new Blob([bytes], { type: header || 'image/png' });
      if (!blob.type.startsWith('image/')) throw new Error(t('common.invalidFileType'));
      const url = URL.createObjectURL(blob);
      setBase64Preview((previous) => {
        if (previous) URL.revokeObjectURL(previous);
        return url;
      });
      setResults([{ name: 'decoded-image.png', blob, size: blob.size, type: blob.type }]);
    } catch (caught) {
      setBase64Preview(undefined);
      setResults([]);
      setError(caught instanceof Error ? caught.message : t('common.error'));
    }
  };

  const readMetadata = async () => {
    if (!files[0]) {
      setError(t('tool.inputRequired'));
      return;
    }
    setProcessing(true);
    setError('');
    try {
      const exifr = await import('exifr');
      const parsed = (await exifr.parse(files[0], { tiff: true, xmp: true, iptc: true })) as Record<string, unknown> | undefined;
      const data = parsed ?? {};
      setMetadata(data);
      const text = JSON.stringify(data, (key, value) => {
        if (value instanceof Uint8Array) return `[binary data: ${value.byteLength} bytes]`;
        return value;
      }, 2);
      const blob = textToBlob(text, 'application/json');
      setResults([{ name: `${files[0].name}.metadata.json`, blob, size: blob.size, type: blob.type }]);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : t('common.error'));
    } finally {
      setProcessing(false);
    }
  };

  const pickFromCanvas = (event: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const bounds = canvas.getBoundingClientRect();
    const x = Math.floor(((event.clientX - bounds.left) / bounds.width) * canvas.width);
    const y = Math.floor(((event.clientY - bounds.top) / bounds.height) * canvas.height);
    const context = canvas.getContext('2d', { willReadFrequently: true });
    const pixel = context?.getImageData(Math.max(0, Math.min(x, canvas.width - 1)), Math.max(0, Math.min(y, canvas.height - 1)), 1, 1).data;
    if (!pixel) return;
    const hex = `#${[pixel[0], pixel[1], pixel[2]].map((value) => value.toString(16).padStart(2, '0')).join('')}`;
    const r = pixel[0] / 255;
    const g = pixel[1] / 255;
    const b = pixel[2] / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const lightness = (max + min) / 2;
    const delta = max - min;
    const saturation = delta === 0 ? 0 : delta / (1 - Math.abs(2 * lightness - 1));
    let hue = 0;
    if (delta !== 0) {
      if (max === r) hue = 60 * (((g - b) / delta) % 6);
      else if (max === g) hue = 60 * ((b - r) / delta + 2);
      else hue = 60 * ((r - g) / delta + 4);
    }
    if (hue < 0) hue += 360;
    const rgb = `rgb(${pixel[0]}, ${pixel[1]}, ${pixel[2]})`;
    const hsl = `hsl(${Math.round(hue)}, ${Math.round(saturation * 100)}%, ${Math.round(lightness * 100)}%)`;
    setPickedColor({ hex, rgb, hsl });
  };

  const copyColor = async () => {
    if (!pickedColor) return;
    await navigator.clipboard.writeText(pickedColor.hex);
  };

  if (tool.id === 'base64-to-image') {
    return (
      <div className="space-y-5">
        <div>
          <Label htmlFor="base64-input">{t('forms.text.textInput')}</Label>
          <Textarea id="base64-input" value={base64Input} onChange={(event) => setBase64Input(event.target.value)} placeholder="data:image/png;base64,..." />
        </div>
        <Button type="button" onClick={decodeBase64}><WandSparkles className="size-4" /> {t('forms.text.decode')}</Button>
        <ErrorMessage message={error} />
        {base64Preview && <img src={base64Preview} alt={t('tools.items.base64-to-image.name')} className="max-h-96 rounded-xl border border-line bg-canvas object-contain p-3" />}
        <ResultPanel files={results} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <FileUploader
        files={files}
        onChange={(next) => {
          setFiles(next);
          setResults([]);
          setMetadata(null);
          setPickedColor(null);
        }}
        accept={tool.accept}
        mimeTypes={tool.mimeTypes}
        kind="image"
      />

      {files[0] && tool.id !== 'color-picker' && (
        <div className="flex justify-center overflow-hidden rounded-2xl border border-line bg-brand-soft/30 p-3">
          <img src={previewUrl} alt={files[0].name} className="max-h-72 max-w-full rounded-lg object-contain" />
        </div>
      )}

      {tool.id === 'image-converter' || tool.id === 'webp-converter' || tool.id === 'image-to-webp' ? (
        <div>
          <Label htmlFor="target-format">{t('forms.image.targetFormat')}</Label>
          <Select id="target-format" value={targetType} onChange={(event) => setTargetType(event.target.value)}>
            {tool.id === 'image-to-webp' ? <option value="image/webp">{t('common.formats.webp')}</option> : (
              <>
                <option value="image/jpeg">{t('common.formats.jpeg')}</option>
                <option value="image/png">{t('common.formats.png')}</option>
                <option value="image/webp">{t('common.formats.webp')}</option>
              </>
            )}
          </Select>
        </div>
      ) : null}

      {tool.id === 'image-compressor' || tool.id === 'image-converter' || tool.id === 'webp-converter' || tool.id === 'image-to-webp' ? (
        <div>
          <Label htmlFor="quality">{t('common.quality')}: {quality}%</Label>
          <input id="quality" type="range" min="10" max="100" value={quality} onChange={(event) => setQuality(Number(event.target.value))} className="w-full accent-brand" />
        </div>
      ) : null}

      {tool.id === 'image-resizer' && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div><Label htmlFor="width">{t('common.width')}</Label><Input id="width" type="number" min="1" max="12000" value={width} onChange={(event) => setWidth(Number(event.target.value))} /></div>
          <div><Label htmlFor="height">{t('common.height')}</Label><Input id="height" type="number" min="1" max="12000" value={height} onChange={(event) => setHeight(Number(event.target.value))} /></div>
          <div className="sm:col-span-2">
            <Label htmlFor="resize-mode">{t('forms.image.resizeMode')}</Label>
            <Select id="resize-mode" value={resizeMode} onChange={(event) => setResizeMode(event.target.value as typeof resizeMode)}>
              <option value="fit">{t('forms.image.fit')}</option>
              <option value="fill">{t('forms.image.fill')}</option>
              <option value="exact">{t('forms.image.exact')}</option>
            </Select>
          </div>
        </div>
      )}

      {tool.id === 'image-cropper' && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div><Label htmlFor="crop-x">{t('forms.image.cropX')}</Label><Input id="crop-x" type="number" min="0" value={cropX} onChange={(event) => setCropX(Number(event.target.value))} /></div>
          <div><Label htmlFor="crop-y">{t('forms.image.cropY')}</Label><Input id="crop-y" type="number" min="0" value={cropY} onChange={(event) => setCropY(Number(event.target.value))} /></div>
          <div><Label htmlFor="crop-width">{t('common.width')}</Label><Input id="crop-width" type="number" min="1" value={cropWidth} onChange={(event) => setCropWidth(Number(event.target.value))} /></div>
          <div><Label htmlFor="crop-height">{t('common.height')}</Label><Input id="crop-height" type="number" min="1" value={cropHeight} onChange={(event) => setCropHeight(Number(event.target.value))} /></div>
        </div>
      )}

      {tool.id === 'image-rotator' && (
        <div><Label htmlFor="rotation">{t('forms.image.rotation')}</Label><Select id="rotation" value={rotation} onChange={(event) => setRotation(Number(event.target.value))}><option value="90">90°</option><option value="180">180°</option><option value="270">270°</option></Select></div>
      )}

      {tool.id === 'image-flipper' && (
        <div><Label htmlFor="direction">{t('forms.image.direction')}</Label><Select id="direction" value={direction} onChange={(event) => setDirection(event.target.value as typeof direction)}><option value="horizontal">{t('forms.image.horizontal')}</option><option value="vertical">{t('forms.image.vertical')}</option></Select></div>
      )}

      {tool.id === 'image-watermark' && (
        <div className="grid gap-4 sm:grid-cols-[1fr_180px]">
          <div><Label htmlFor="watermark">{t('forms.image.watermarkText')}</Label><Input id="watermark" value={watermarkText} onChange={(event) => setWatermarkText(event.target.value)} /></div>
          <div><Label htmlFor="opacity">{t('forms.image.opacity')}: {opacity}%</Label><input id="opacity" type="range" min="10" max="100" value={opacity} onChange={(event) => setOpacity(Number(event.target.value))} className="w-full accent-brand" /></div>
        </div>
      )}

      {tool.id === 'image-blur-tool' && (
        <div><Label htmlFor="blur">{t('forms.image.blurRadius')}: {blurRadius}px</Label><input id="blur" type="range" min="1" max="40" value={blurRadius} onChange={(event) => setBlurRadius(Number(event.target.value))} className="w-full accent-brand" /></div>
      )}

      {tool.id === 'color-picker' && files[0] && (
        <div className="space-y-4">
          <div className="overflow-auto rounded-2xl border border-line bg-canvas p-3">
            <canvas ref={canvasRef} onClick={pickFromCanvas} className="mx-auto max-w-full cursor-crosshair rounded-lg" aria-label={t('tools.items.color-picker.name')} />
          </div>
          <p className="text-center text-sm text-muted"><Pipette className="me-1 inline size-4" />{t('forms.image.cropX')} / {t('forms.image.cropY')}</p>
          {pickedColor && (
            <Card className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
              <span className="size-12 shrink-0 rounded-xl border border-line" style={{ backgroundColor: pickedColor.hex }} />
              <div className="min-w-0 flex-1 font-mono text-sm text-ink"><p>{pickedColor.hex}</p><p className="text-muted">{pickedColor.rgb}</p><p className="text-muted">{pickedColor.hsl}</p></div>
              <Button type="button" variant="outline" onClick={copyColor}><Copy className="size-4" /> {t('common.copy')}</Button>
            </Card>
          )}
        </div>
      )}

      {tool.id === 'image-metadata-viewer' && metadata && (
        <div className="max-h-80 overflow-auto rounded-xl bg-[#14221c] p-4 text-xs text-emerald-50">
          <pre className="whitespace-pre-wrap break-all" dir="ltr">{JSON.stringify(metadata, (key, value) => value instanceof Uint8Array ? `[binary data: ${value.byteLength} bytes]` : value, 2)}</pre>
        </div>
      )}

      <ErrorMessage message={error} />

      {tool.id === 'color-picker' ? (
        <p className="text-center text-sm text-muted"><Eye className="me-1 inline size-4" />{t('tool.step1')}</p>
      ) : (
        <div className="flex flex-wrap gap-3">
          {tool.id === 'image-to-base64' ? (
            <Button type="button" onClick={convertToBase64} disabled={!files.length}><ScanSearch className="size-4" /> {t('common.process')}</Button>
          ) : tool.id === 'image-metadata-viewer' ? (
            <Button type="button" onClick={readMetadata} disabled={!files.length}><ScanSearch className="size-4" /> {t('common.process')}</Button>
          ) : (
            <Button type="button" onClick={processImageFiles} loading={processing} disabled={!files.length}><WandSparkles className="size-4" /> {t('common.process')}</Button>
          )}
          {processing && <Button type="button" variant="outline" onClick={() => abortRef.current?.abort()}>{t('common.cancel')}</Button>}
        </div>
      )}

      {processing && <ProgressIndicator progress={progress} />}
      <ResultPanel files={results} />
    </div>
  );
}
