import { useState } from 'react';
import { File as FileIcon, X, FileCheck2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { DropZone } from './DropZone';
import { Button } from '@/components/ui/Button';
import { formatBytes } from '@/lib/utils';
import { validateFile, type FileKind } from '@/lib/fileValidation';

export function FileUploader({
  files,
  onChange,
  accept,
  mimeTypes,
  multiple = false,
  kind = 'default',
}: {
  files: File[];
  onChange: (files: File[]) => void;
  accept?: string;
  mimeTypes?: string[];
  multiple?: boolean;
  kind?: FileKind;
}) {
  const { t } = useTranslation();
  const [error, setError] = useState('');

  const handleFiles = async (incoming: File[]) => {
    if (!multiple && incoming.length > 1) {
      setError(t('common.singleFileOnly'));
      return;
    }
    for (const file of incoming) {
      const validation = await validateFile(file, mimeTypes, kind);
      if (!validation.valid) {
        setError(
          validation.reason === 'fileTooLarge'
            ? t('common.fileTooLarge', { size: formatBytes(validation.maxSize) })
            : t('common.invalidFileType'),
        );
        return;
      }
    }
    setError('');
    onChange(multiple ? [...files, ...incoming] : incoming);
  };

  return (
    <div>
      <DropZone accept={accept} multiple={multiple} onFiles={handleFiles} />
      {error && <p className="mt-3 text-sm font-medium text-red-600" role="alert">{error}</p>}
      {files.length > 0 && (
        <div className="mt-4 space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-ink">{t('common.selectedFiles')}</p>
            <Button type="button" variant="ghost" size="sm" onClick={() => onChange([])}>
              <X className="size-3.5" aria-hidden="true" /> {t('common.clearAll')}
            </Button>
          </div>
          <ul className="space-y-2">
            {files.map((file, index) => (
              <li key={`${file.name}-${file.lastModified}-${index}`} className="flex items-center gap-3 rounded-xl border border-line bg-surface px-3 py-2.5">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand">
                  <FileIcon className="size-4" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-ink">{file.name}</span>
                  <span className="block text-xs text-muted">{formatBytes(file.size)}</span>
                </span>
                <FileCheck2 className="size-4 shrink-0 text-brand" aria-hidden="true" />
                <button
                  type="button"
                  onClick={() => onChange(files.filter((_, fileIndex) => fileIndex !== index))}
                  className="grid size-8 place-items-center rounded-lg text-muted transition hover:bg-red-50 hover:text-red-600"
                  aria-label={`${t('common.remove')}: ${file.name}`}
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
