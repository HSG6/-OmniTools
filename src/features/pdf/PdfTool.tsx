import { useState } from 'react';
import { FileStack, FileText, LockKeyhole, RotateCw, ScanText, Stamp, Wrench } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input, Label, Select } from '@/components/ui/Field';
import { FileUploader } from '@/components/tools/FileUploader';
import { ResultPanel } from '@/components/tools/ResultPanel';
import { ProgressIndicator } from '@/components/tools/ProgressIndicator';
import { ErrorMessage } from '@/components/tools/ErrorMessage';
import {
  addPageNumbers,
  addPdfWatermark,
  compressPdf,
  deletePdfPages,
  extractImagesFromPdf,
  extractPdfPages,
  getPdfDetails,
  imagesToPdf,
  mergePdfs,
  pdfToImages,
  pdfToText,
  protectPdf,
  reorderPdfPages,
  rotatePdf,
  splitPdf,
  unlockPdf,
  type PdfProcessingResult,
} from '@/services/pdfProcessor';
import { textToBlob } from '@/lib/utils';
import type { ToolDefinition, ToolResultFile } from '@/types/tool';

export function PdfTool({ tool }: { tool: ToolDefinition }) {
  const { t } = useTranslation();
  const [files, setFiles] = useState<File[]>([]);
  const [results, setResults] = useState<ToolResultFile[]>([]);
  const [details, setDetails] = useState<Record<string, unknown> | null>(null);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [pageNumbers, setPageNumbers] = useState('');
  const [angle, setAngle] = useState(90);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pageNumberFormat, setPageNumberFormat] = useState('Page {page} of {total}');
  const [watermarkText, setWatermarkText] = useState('OmniTools');
  const [imageType, setImageType] = useState<'image/png' | 'image/jpeg'>('image/png');
  const [scale, setScale] = useState(1.5);

  const isImagesInput = tool.id === 'images-to-pdf';
  const acceptsMultiple = tool.id === 'merge-pdf' || isImagesInput;

  const translateError = (message: string) => {
    const known = ['PDF_SELECT_PAGES', 'PDF_MIN_PAGE', 'PDF_ORDER', 'PDF_PASSWORD', 'PDF_NO_IMAGES'];
    return known.includes(message) ? t(`common.${message}`) : message;
  };

  const process = async () => {
    if (!files.length || (!acceptsMultiple && files.length !== 1)) {
      setError(t('tool.inputRequired'));
      return;
    }
    if ((tool.id === 'protect-pdf' || tool.id === 'unlock-pdf') && !password) {
      setError(t('common.PDF_PASSWORD'));
      return;
    }
    if (tool.id === 'protect-pdf' && password !== confirmPassword) {
      setError(t('forms.pdf.passwordMismatch'));
      return;
    }

    setProcessing(true);
    setError('');
    setResults([]);
    setDetails(null);
    setProgress(12);

    try {
      let output: PdfProcessingResult;
      const file = files[0];
      switch (tool.id) {
        case 'merge-pdf': output = await mergePdfs(files); break;
        case 'split-pdf': output = await splitPdf(file, pageNumbers); break;
        case 'compress-pdf': output = await compressPdf(file); break;
        case 'rotate-pdf': output = await rotatePdf(file, angle); break;
        case 'delete-pdf-pages': output = await deletePdfPages(file, pageNumbers); break;
        case 'extract-pdf-pages': output = await extractPdfPages(file, pageNumbers); break;
        case 'pdf-to-images': output = await pdfToImages(file, imageType, scale); break;
        case 'images-to-pdf': output = await imagesToPdf(files); break;
        case 'pdf-to-text': output = await pdfToText(file); break;
        case 'pdf-page-counter': {
          const values = await getPdfDetails(file);
          const blob = textToBlob(JSON.stringify(values, null, 2), 'application/json');
          output = { files: [{ name: `${file.name}.details.json`, blob }], details: values };
          break;
        }
        case 'pdf-metadata-viewer': {
          const values = await getPdfDetails(file);
          const blob = textToBlob(JSON.stringify(values, null, 2), 'application/json');
          output = { files: [{ name: `${file.name}.metadata.json`, blob }], details: values };
          break;
        }
        case 'add-page-numbers': output = await addPageNumbers(file, pageNumberFormat); break;
        case 'add-watermark-to-pdf': output = await addPdfWatermark(file, watermarkText); break;
        case 'protect-pdf': output = await protectPdf(file, password); break;
        case 'unlock-pdf': output = await unlockPdf(file, password); break;
        case 'reorder-pdf-pages': output = await reorderPdfPages(file, pageNumbers); break;
        case 'extract-images-from-pdf': output = await extractImagesFromPdf(file); break;
        default: throw new Error(t('common.error'));
      }
      setProgress(100);
      setResults(output.files.map((item) => ({ ...item, size: item.blob.size, type: item.blob.type })));
      setDetails(output.details ?? null);
    } catch (caught) {
      setError(translateError(caught instanceof Error ? caught.message : t('common.error')));
    } finally {
      setProcessing(false);
    }
  };

  const showsPageSelection = ['split-pdf', 'delete-pdf-pages', 'extract-pdf-pages', 'reorder-pdf-pages'].includes(tool.id);
  const showsPassword = tool.id === 'protect-pdf' || tool.id === 'unlock-pdf';

  return (
    <div className="space-y-6">
      <FileUploader
        files={files}
        onChange={(next) => {
          setFiles(next);
          setResults([]);
          setDetails(null);
        }}
        accept={tool.accept}
        mimeTypes={tool.mimeTypes}
        multiple={acceptsMultiple}
        kind={isImagesInput ? 'image' : 'pdf'}
      />

      {showsPageSelection && (
        <div>
          <Label htmlFor="page-numbers">{t('forms.pdf.pageNumbers')}</Label>
          <Input id="page-numbers" value={pageNumbers} onChange={(event) => setPageNumbers(event.target.value)} placeholder="1, 3-5, 8" />
          {tool.id === 'split-pdf' && <p className="mt-2 text-xs text-muted">{t('forms.pdf.allPages')}</p>}
        </div>
      )}

      {tool.id === 'rotate-pdf' && (
        <div>
          <Label htmlFor="pdf-angle">{t('forms.image.rotation')}</Label>
          <Select id="pdf-angle" value={angle} onChange={(event) => setAngle(Number(event.target.value))}>
            <option value="90">90°</option><option value="180">180°</option><option value="270">270°</option>
          </Select>
        </div>
      )}

      {showsPassword && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div><Label htmlFor="pdf-password">{t('forms.pdf.password')}</Label><Input id="pdf-password" type="password" autoComplete="off" value={password} onChange={(event) => setPassword(event.target.value)} /></div>
          {tool.id === 'protect-pdf' && <div><Label htmlFor="pdf-confirm-password">{t('forms.pdf.confirmPassword')}</Label><Input id="pdf-confirm-password" type="password" autoComplete="off" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} /></div>}
        </div>
      )}

      {tool.id === 'add-page-numbers' && (
        <div><Label htmlFor="page-format">{t('forms.pdf.pageNumberFormat')}</Label><Input id="page-format" value={pageNumberFormat} onChange={(event) => setPageNumberFormat(event.target.value)} /></div>
      )}

      {tool.id === 'add-watermark-to-pdf' && (
        <div><Label htmlFor="pdf-watermark">{t('forms.image.watermarkText')}</Label><Input id="pdf-watermark" value={watermarkText} onChange={(event) => setWatermarkText(event.target.value)} /></div>
      )}

      {tool.id === 'pdf-to-images' && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="pdf-image-type">{t('forms.image.targetFormat')}</Label>
            <Select id="pdf-image-type" value={imageType} onChange={(event) => setImageType(event.target.value as typeof imageType)}>
              <option value="image/png">{t('common.formats.png')}</option>
              <option value="image/jpeg">{t('common.formats.jpeg')}</option>
            </Select>
          </div>
          <div><Label htmlFor="pdf-scale">{t('forms.pdf.scale')}: {scale}×</Label><input id="pdf-scale" type="range" min="0.5" max="3" step="0.25" value={scale} onChange={(event) => setScale(Number(event.target.value))} className="w-full accent-brand" /></div>
        </div>
      )}

      <ErrorMessage message={error} />

      <Button type="button" onClick={process} loading={processing} disabled={!files.length}>
        {tool.id === 'pdf-to-text' ? <ScanText className="size-4" /> : tool.id === 'protect-pdf' || tool.id === 'unlock-pdf' ? <LockKeyhole className="size-4" /> : tool.id === 'rotate-pdf' ? <RotateCw className="size-4" /> : tool.id === 'add-watermark-to-pdf' ? <Stamp className="size-4" /> : tool.id === 'merge-pdf' || tool.id === 'images-to-pdf' ? <FileStack className="size-4" /> : tool.id === 'pdf-page-counter' || tool.id === 'pdf-metadata-viewer' ? <FileText className="size-4" /> : <Wrench className="size-4" />}
        {t('common.process')}
      </Button>

      {processing && <ProgressIndicator progress={progress} />}

      {details && (
        <Card className="overflow-auto p-4">
          <pre className="whitespace-pre-wrap text-xs leading-6 text-ink" dir="ltr">{JSON.stringify(details, null, 2)}</pre>
        </Card>
      )}

      <ResultPanel files={results} />
    </div>
  );
}
