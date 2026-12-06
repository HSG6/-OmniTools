import { useRef, useState, type DragEvent, type KeyboardEvent } from 'react';
import { UploadCloud, FileUp } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';

export function DropZone({
  accept,
  multiple = false,
  onFiles,
  disabled = false,
}: {
  accept?: string;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
  disabled?: boolean;
}) {
  const { t } = useTranslation();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const acceptFiles = (fileList: FileList | null) => {
    if (!fileList) return;
    const files = Array.from(fileList);
    onFiles(multiple ? files : files.slice(0, 1));
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    if (!disabled) acceptFiles(event.dataTransfer.files);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if ((event.key === 'Enter' || event.key === ' ') && !disabled) {
      event.preventDefault();
      inputRef.current?.click();
    }
  };

  return (
    <div
      role="button"
      tabIndex={disabled ? -1 : 0}
      onClick={() => !disabled && inputRef.current?.click()}
      onKeyDown={handleKeyDown}
      onDragEnter={(event) => {
        event.preventDefault();
        if (!disabled) setDragging(true);
      }}
      onDragOver={(event) => event.preventDefault()}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node)) setDragging(false);
      }}
      onDrop={handleDrop}
      aria-label={t('common.dropFiles')}
      aria-disabled={disabled}
      className={cn(
        'group flex min-h-52 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-5 py-9 text-center outline-none transition focus-visible:ring-4 focus-visible:ring-brand/15',
        dragging ? 'border-brand bg-brand-soft' : 'border-line bg-brand-soft/25 hover:border-brand/45 hover:bg-brand-soft/50',
        disabled && 'pointer-events-none opacity-60',
      )}
    >
      <span className="mb-4 grid size-12 place-items-center rounded-2xl bg-surface text-brand shadow-sm transition group-hover:-translate-y-0.5">
        <UploadCloud className="size-6" aria-hidden="true" />
      </span>
      <p className="font-semibold text-ink">{t('common.dropFiles')}</p>
      <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-brand">
        <FileUp className="size-4" aria-hidden="true" /> {t('common.selectFile')}
      </p>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={(event) => {
          acceptFiles(event.target.files);
          event.target.value = '';
        }}
        className="sr-only"
        tabIndex={-1}
      />
    </div>
  );
}
