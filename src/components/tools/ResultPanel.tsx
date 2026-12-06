import { Download, FileArchive, Image as ImageIcon, FileText, CheckCircle2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { downloadBlob, formatBytes } from '@/lib/utils';
import type { ToolResultFile } from '@/types/tool';

export function DownloadButton({ file }: { file: ToolResultFile }) {
  const { t } = useTranslation();
  return (
    <Button type="button" onClick={() => downloadBlob(file.blob, file.name)}>
      <Download className="size-4" aria-hidden="true" />
      {t('common.download')}
    </Button>
  );
}

export function ResultPanel({ files }: { files: ToolResultFile[] }) {
  const { t } = useTranslation();

  if (!files.length) return null;

  return (
    <section className="rounded-2xl border border-brand/20 bg-brand-soft/55 p-5" aria-live="polite">
      <div className="mb-4 flex items-center gap-2 text-sm font-bold text-brand-dark">
        <CheckCircle2 className="size-5" aria-hidden="true" />
        {t('common.downloadReady')}
      </div>
      <ul className="space-y-2">
        {files.map((file, index) => {
          const Icon = file.type.startsWith('image/') ? ImageIcon : file.type.includes('zip') ? FileArchive : FileText;
          return (
            <li key={`${file.name}-${index}`} className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-3 sm:flex-row sm:items-center">
              <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-ink">{file.name}</span>
                <span className="block text-xs text-muted">{formatBytes(file.size)}</span>
              </span>
              <DownloadButton file={file} />
            </li>
          );
        })}
      </ul>
      {files.length > 1 && (
        <Button
          type="button"
          className="mt-3 w-full sm:w-auto"
          onClick={() => files.forEach((file) => downloadBlob(file.blob, file.name))}
        >
          <Download className="size-4" aria-hidden="true" /> {t('common.downloadAll')}
        </Button>
      )}
    </section>
  );
}
