import { useEffect, useRef, useState } from 'react';
import { KeyRound, QrCode, ScanQrCode, WandSparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import jsQR from 'jsqr';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input, Label, Select, Textarea } from '@/components/ui/Field';
import { FileUploader } from '@/components/tools/FileUploader';
import { ResultPanel } from '@/components/tools/ResultPanel';
import { ErrorMessage } from '@/components/tools/ErrorMessage';
import {
  convertTimestamp,
  createBarcodeSvg,
  createQrCode,
  decodeJwt,
  explainCron,
  formatHtml,
  formatSql,
  generatePassword,
  generateUuid,
  hashText,
  minifyCss,
  minifyJavascript,
  testRegex,
} from '@/services/developerProcessor';
import { textToBlob } from '@/lib/utils';
import type { ToolDefinition, ToolResultFile } from '@/types/tool';

export function DeveloperTool({ tool }: { tool: ToolDefinition }) {
  const { t } = useTranslation();
  const [value, setValue] = useState('');
  const [output, setOutput] = useState('');
  const [results, setResults] = useState<ToolResultFile[]>([]);
  const [error, setError] = useState('');
  const [count, setCount] = useState(1);
  const [passwordLength, setPasswordLength] = useState(20);
  const [uppercase, setUppercase] = useState(true);
  const [lowercase, setLowercase] = useState(true);
  const [numbers, setNumbers] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [algorithm, setAlgorithm] = useState<'SHA-1' | 'SHA-256' | 'SHA-384' | 'SHA-512'>('SHA-256');
  const [flags, setFlags] = useState('gm');
  const [testString, setTestString] = useState('');
  const [matches, setMatches] = useState<Array<{ value: string; index: number; groups: Record<string, string> }>>([]);
  const [timestampMode, setTimestampMode] = useState<'unix' | 'date'>('unix');
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [barcodeSvg, setBarcodeSvg] = useState('');
  const [qrReaderFile, setQrReaderFile] = useState<File[]>([]);
  const [qrDecoded, setQrDecoded] = useState('');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const addTextResult = (text: string, extension = 'txt') => {
    const blob = textToBlob(text);
    setOutput(text);
    setResults([{ name: `omnitools-output.${extension}`, blob, size: blob.size, type: blob.type }]);
  };

  const run = async () => {
    setError('');
    setMatches([]);
    try {
      switch (tool.id) {
        case 'uuid-generator': {
          const values = Array.from({ length: Math.max(1, Math.min(100, count)) }, generateUuid);
          addTextResult(values.join('\n'));
          break;
        }
        case 'password-generator': {
          const password = generatePassword({ length: passwordLength, uppercase, lowercase, numbers, symbols });
          addTextResult(password);
          break;
        }
        case 'hash-generator': {
          const hash = await hashText(value, algorithm);
          addTextResult(hash);
          break;
        }
        case 'jwt-decoder': {
          const decoded = decodeJwt(value);
          addTextResult(JSON.stringify(decoded, null, 2), 'json');
          break;
        }
        case 'regex-tester': {
          const found = testRegex(value, flags, testString);
          setMatches(found);
          addTextResult(JSON.stringify(found, null, 2), 'json');
          break;
        }
        case 'css-minifier': addTextResult(minifyCss(value), 'css'); break;
        case 'javascript-minifier': addTextResult(minifyJavascript(value), 'js'); break;
        case 'html-formatter': addTextResult(formatHtml(value), 'html'); break;
        case 'sql-formatter': addTextResult(formatSql(value), 'sql'); break;
        case 'timestamp-converter': {
          const date = timestampMode === 'unix' ? value : new Date(value).toISOString();
          addTextResult(JSON.stringify(convertTimestamp(date), null, 2), 'json');
          break;
        }
        case 'cron-expression-helper': {
          const result = explainCron(value);
          addTextResult(JSON.stringify(result, null, 2), 'json');
          break;
        }
        case 'qr-code-generator': {
          const qr = await createQrCode(value, 512);
          setQrDataUrl(qr.dataUrl);
          setResults([{ name: 'qr-code.png', blob: qr.blob, size: qr.blob.size, type: qr.blob.type }]);
          setOutput('');
          break;
        }
        case 'barcode-generator': {
          const barcode = await createBarcodeSvg(value);
          setBarcodeSvg(barcode.svg);
          setResults([{ name: 'barcode.svg', blob: barcode.blob, size: barcode.blob.size, type: barcode.blob.type }]);
          setOutput('');
          break;
        }
        default: setError(t('common.error'));
      }
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : t('common.error');
      const known = ['PASSWORD_OPTIONS', 'JWT_FORMAT', 'TIMESTAMP_INVALID', 'CRON_FORMAT'];
      setError(known.includes(message) ? t(`common.${message}`) : message);
      setOutput('');
      setResults([]);
    }
  };

  useEffect(() => {
    if (tool.id !== 'qr-code-reader' || !qrReaderFile[0] || !canvasRef.current) return;
    let active = true;
    const image = new Image();
    const url = URL.createObjectURL(qrReaderFile[0]);
    image.onload = () => {
      if (!active || !canvasRef.current) return;
      const canvas = canvasRef.current;
      const maxSize = 1200;
      const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
      canvas.width = Math.round(image.width * scale);
      canvas.height = Math.round(image.height * scale);
      const context = canvas.getContext('2d', { willReadFrequently: true });
      context?.drawImage(image, 0, 0, canvas.width, canvas.height);
      const data = context?.getImageData(0, 0, canvas.width, canvas.height);
      const result = data ? jsQR(data.data, data.width, data.height, { inversionAttempts: 'attemptBoth' }) : null;
      setQrDecoded(result?.data ?? '');
      setError(result ? '' : t('common.QR_NOT_FOUND'));
    };
    image.onerror = () => setError(t('common.invalidFileType'));
    image.src = url;
    return () => {
      active = false;
      URL.revokeObjectURL(url);
    };
  }, [qrReaderFile, t, tool.id]);

  const needsValue = !['uuid-generator', 'password-generator', 'qr-code-reader'].includes(tool.id);
  const showTextarea = ['hash-generator', 'jwt-decoder', 'regex-tester', 'css-minifier', 'javascript-minifier', 'html-formatter', 'sql-formatter'].includes(tool.id);

  return (
    <div className="space-y-6">
      {tool.id === 'uuid-generator' && (
        <div><Label htmlFor="uuid-count">{t('forms.developer.count')}</Label><Input id="uuid-count" type="number" min="1" max="100" value={count} onChange={(event) => setCount(Number(event.target.value))} /></div>
      )}

      {tool.id === 'password-generator' && (
        <div className="space-y-4">
          <div><Label htmlFor="password-length">{t('forms.developer.length')}: {passwordLength}</Label><input id="password-length" type="range" min="8" max="128" value={passwordLength} onChange={(event) => setPasswordLength(Number(event.target.value))} className="w-full accent-brand" /></div>
          <div className="grid grid-cols-2 gap-3">
            {[
              [t('forms.developer.uppercase'), uppercase, setUppercase],
              [t('forms.developer.lowercase'), lowercase, setLowercase],
              [t('forms.developer.numbers'), numbers, setNumbers],
              [t('forms.developer.symbols'), symbols, setSymbols],
            ].map(([label, checked, setter]) => (
              <label key={String(label)} className="flex cursor-pointer items-center gap-2 rounded-xl border border-line bg-canvas p-3 text-sm font-semibold text-ink">
                <input type="checkbox" checked={Boolean(checked)} onChange={(event) => (setter as (value: boolean) => void)(event.target.checked)} className="size-4 accent-brand" />
                {label as string}
              </label>
            ))}
          </div>
        </div>
      )}

      {tool.id === 'hash-generator' && (
        <div><Label htmlFor="hash-algorithm">{t('forms.developer.algorithm')}</Label><Select id="hash-algorithm" value={algorithm} onChange={(event) => setAlgorithm(event.target.value as typeof algorithm)}><option value="SHA-1">SHA-1</option><option value="SHA-256">SHA-256</option><option value="SHA-384">SHA-384</option><option value="SHA-512">SHA-512</option></Select></div>
      )}

      {showTextarea && (
        <div><Label htmlFor="developer-input">{t('forms.text.textInput')}</Label><Textarea id="developer-input" value={value} onChange={(event) => setValue(event.target.value)} /></div>
      )}

      {tool.id === 'regex-tester' && (
        <div className="grid gap-4 sm:grid-cols-[120px_1fr]">
          <div><Label htmlFor="regex-flags">{t('forms.developer.flags')}</Label><Input id="regex-flags" value={flags} onChange={(event) => setFlags(event.target.value)} /></div>
          <div><Label htmlFor="regex-test">{t('forms.developer.testString')}</Label><Textarea id="regex-test" value={testString} onChange={(event) => setTestString(event.target.value)} /></div>
        </div>
      )}

      {tool.id === 'timestamp-converter' && (
        <div className="space-y-4">
          <div><Label htmlFor="timestamp-mode">{t('forms.developer.timestamp')}</Label><Select id="timestamp-mode" value={timestampMode} onChange={(event) => setTimestampMode(event.target.value as typeof timestampMode)}><option value="unix">Unix</option><option value="date">{t('forms.everyday.date')}</option></Select></div>
          {timestampMode === 'unix' ? <Input value={value} onChange={(event) => setValue(event.target.value)} placeholder="1712345678" /> : <Input type="datetime-local" value={value} onChange={(event) => setValue(event.target.value)} />}
        </div>
      )}

      {tool.id === 'qr-code-generator' && (
        <div><Label htmlFor="qr-content">{t('forms.developer.qrContent')}</Label><Textarea id="qr-content" value={value} onChange={(event) => setValue(event.target.value)} /></div>
      )}

      {tool.id === 'barcode-generator' && (
        <div><Label htmlFor="barcode-value">{t('forms.developer.barcodeValue')}</Label><Input id="barcode-value" value={value} onChange={(event) => setValue(event.target.value)} /></div>
      )}

      {tool.id === 'qr-code-reader' && (
        <div className="space-y-4">
          <FileUploader files={qrReaderFile} onChange={setQrReaderFile} accept="image/*" mimeTypes={['image/png', 'image/jpeg', 'image/webp']} kind="image" />
          <canvas ref={canvasRef} className="mx-auto max-h-96 max-w-full rounded-xl border border-line bg-canvas" />
          {qrDecoded && <Card className="p-4"><p className="break-all font-mono text-sm text-ink" dir="auto">{qrDecoded}</p></Card>}
        </div>
      )}

      {tool.id === 'regex-tester' && matches.length > 0 && (
        <Card className="max-h-64 overflow-auto p-4"><pre className="text-xs text-ink" dir="ltr">{JSON.stringify(matches, null, 2)}</pre></Card>
      )}

      {qrDataUrl && <img src={qrDataUrl} alt={t('tools.items.qr-code-generator.name')} className="mx-auto size-64 rounded-2xl border border-line bg-white p-3" />}
      {barcodeSvg && <div className="overflow-auto rounded-2xl border border-line bg-white p-4" dangerouslySetInnerHTML={{ __html: barcodeSvg }} />}

      <ErrorMessage message={error} />

      {tool.id !== 'qr-code-reader' && (
        <Button type="button" onClick={run} disabled={needsValue && !value}>
          {tool.id === 'uuid-generator' || tool.id === 'password-generator' ? <KeyRound className="size-4" /> : tool.id === 'qr-code-generator' ? <QrCode className="size-4" /> : tool.id === 'qr-code-reader' ? <ScanQrCode className="size-4" /> : <WandSparkles className="size-4" />}
          {t('common.generate')}
        </Button>
      )}

      {output && <Card className="max-h-80 overflow-auto p-4"><pre className="whitespace-pre-wrap break-all text-sm leading-7 text-ink" dir="auto">{output}</pre></Card>}
      <ResultPanel files={results} />
    </div>
  );
}
