import { useRef, useState } from 'react';
import { Clapperboard, FileAudio, FileVideo2, Info, Scissors } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input, Label, Select } from '@/components/ui/Field';
import { FileUploader } from '@/components/tools/FileUploader';
import { ResultPanel } from '@/components/tools/ResultPanel';
import { ProgressIndicator } from '@/components/tools/ProgressIndicator';
import { ErrorMessage } from '@/components/tools/ErrorMessage';
import {
  generateVideoThumbnail,
  processMedia,
  readMediaMetadata,
  type MediaTarget,
} from '@/services/mediaProcessor';
import type { ToolDefinition, ToolResultFile } from '@/types/tool';

export function MediaTool({ tool }: { tool: ToolDefinition }) {
  const { t } = useTranslation();
  const [files, setFiles] = useState<File[]>([]);
  const [results, setResults] = useState<ToolResultFile[]>([]);
  const [metadata, setMetadata] = useState<Record<string, unknown> | null>(null);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [target, setTarget] = useState<MediaTarget>(tool.category === 'audio' ? 'mp3' : 'mp4');
  const [quality, setQuality] = useState(75);
  const [width, setWidth] = useState(1280);
  const [startTime, setStartTime] = useState(0);
  const [endTime, setEndTime] = useState(10);
  const [audioBitrate, setAudioBitrate] = useState(192);
  const [gifWidth, setGifWidth] = useState(480);
  const [gifFps, setGifFps] = useState(15);
  const [thumbnailTime, setThumbnailTime] = useState(1);
  const abortRef = useRef<AbortController | null>(null);
  const isAudio = tool.category === 'audio';
  const multiple = tool.id === 'audio-merger';

  const run = async () => {
    if (!files.length || (multiple && files.length < 2)) {
      setError(multiple ? t('common.MEDIA_MULTIPLE_REQUIRED') : t('tool.inputRequired'));
      return;
    }
    setProcessing(true);
    setError('');
    setResults([]);
    setMetadata(null);
    setProgress(0);
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      if (tool.id === 'video-metadata-viewer' || tool.id === 'audio-metadata-viewer') {
        const values = await readMediaMetadata(files[0], isAudio ? 'audio' : 'video');
        setMetadata(values);
        setProgress(100);
      } else if (tool.id === 'video-thumbnail-generator') {
        const result = await generateVideoThumbnail(files[0], thumbnailTime);
        setResults([result]);
        setProgress(100);
      } else {
        const output = await processMedia(
          tool.id,
          files,
          {
            target,
            quality,
            width,
            height: Math.round((width * 9) / 16),
            startTime,
            endTime,
            audioBitrate,
            gifWidth,
            gifFps,
          },
          {
            signal: controller.signal,
            onProgress: (event) => {
              if (typeof event.progress === 'number') setProgress(event.progress);
            },
          },
        );
        setResults(output);
        setProgress(100);
      }
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : t('common.error');
      const known = ['MEDIA_PROCESS_FAILED', 'MEDIA_MULTIPLE_REQUIRED', 'MEDIA_UNSUPPORTED', 'CANVAS_UNAVAILABLE'];
      setError(known.includes(message) ? t(`common.${message}`) : message);
    } finally {
      setProcessing(false);
      abortRef.current = null;
    }
  };

  const isMetadata = tool.id === 'video-metadata-viewer' || tool.id === 'audio-metadata-viewer';
  const isThumbnail = tool.id === 'video-thumbnail-generator';
  const isConverter = tool.id === 'video-converter' || tool.id === 'audio-converter';
  const isTrim = tool.id === 'video-trimmer' || tool.id === 'audio-trimmer';

  return (
    <div className="space-y-6">
      <FileUploader
        files={files}
        onChange={(next) => {
          setFiles(next);
          setResults([]);
          setMetadata(null);
        }}
        accept={tool.accept}
        mimeTypes={tool.mimeTypes}
        multiple={multiple}
        kind={isAudio ? 'audio' : 'video'}
      />

      {isConverter && (
        <div>
          <Label htmlFor="media-target">{t('forms.media.targetFormat')}</Label>
          <Select id="media-target" value={target} onChange={(event) => setTarget(event.target.value as MediaTarget)}>
            {isAudio ? (
              <>
                <option value="mp3">{t('common.formats.mp3')}</option><option value="wav">{t('common.formats.wav')}</option><option value="m4a">{t('common.formats.m4a')}</option><option value="ogg">{t('common.formats.ogg')}</option><option value="webm">WebM Audio</option>
              </>
            ) : (
              <>
                <option value="mp4">{t('common.formats.mp4')}</option><option value="webm">{t('common.formats.webm')}</option><option value="mov">{t('common.formats.mov')}</option>
              </>
            )}
          </Select>
        </div>
      )}

      {(tool.id === 'video-compressor' || isConverter) && (
        <div><Label htmlFor="media-quality">{t('forms.media.videoQuality')}: {quality}%</Label><input id="media-quality" type="range" min="30" max="100" value={quality} onChange={(event) => setQuality(Number(event.target.value))} className="w-full accent-brand" /></div>
      )}

      {tool.id === 'video-resizer' && (
        <div><Label htmlFor="media-width">{t('common.width')}</Label><Input id="media-width" type="number" min="32" max="3840" value={width} onChange={(event) => setWidth(Number(event.target.value))} /></div>
      )}

      {isTrim && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div><Label htmlFor="media-start">{t('common.startTime')}</Label><Input id="media-start" type="number" min="0" step="0.1" value={startTime} onChange={(event) => setStartTime(Number(event.target.value))} /></div>
          <div><Label htmlFor="media-end">{t('common.endTime')}</Label><Input id="media-end" type="number" min="0.1" step="0.1" value={endTime} onChange={(event) => setEndTime(Number(event.target.value))} /></div>
        </div>
      )}

      {(tool.id === 'audio-compressor' || tool.id === 'audio-converter') && (
        <div><Label htmlFor="audio-bitrate">{t('forms.media.audioBitrate')}: {audioBitrate} kbps</Label><input id="audio-bitrate" type="range" min="32" max="320" step="32" value={audioBitrate} onChange={(event) => setAudioBitrate(Number(event.target.value))} className="w-full accent-brand" /></div>
      )}

      {tool.id === 'mp4-to-gif' && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div><Label htmlFor="gif-width">{t('forms.media.gifWidth')}</Label><Input id="gif-width" type="number" min="80" max="1920" value={gifWidth} onChange={(event) => setGifWidth(Number(event.target.value))} /></div>
          <div><Label htmlFor="gif-fps">{t('forms.media.gifFps')}</Label><Input id="gif-fps" type="number" min="1" max="30" value={gifFps} onChange={(event) => setGifFps(Number(event.target.value))} /></div>
        </div>
      )}

      {isThumbnail && (
        <div><Label htmlFor="thumbnail-time">{t('forms.media.thumbnailTime')}</Label><Input id="thumbnail-time" type="number" min="0" step="0.1" value={thumbnailTime} onChange={(event) => setThumbnailTime(Number(event.target.value))} /></div>
      )}

      {multiple && <p className="text-sm text-muted">{t('forms.media.mergeOrder')}</p>}

      {!isMetadata && !isThumbnail && (
        <p className="flex items-start gap-2 rounded-xl bg-brand-soft/60 p-3 text-xs leading-5 text-muted"><Info className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden="true" />{t('forms.media.ffmpegNote')}</p>
      )}

      {tool.id === 'audio-compressor' && (
        <div>
          <Label htmlFor="audio-compression-bitrate">{t('forms.media.audioBitrate')}: {audioBitrate} kbps</Label>
          <input id="audio-compression-bitrate" type="range" min="32" max="320" step="32" value={audioBitrate} onChange={(event) => setAudioBitrate(Number(event.target.value))} className="w-full accent-brand" />
        </div>
      )}

      <ErrorMessage message={error} />

      <div className="flex flex-wrap gap-3">
        <Button type="button" onClick={run} loading={processing} disabled={!files.length || (multiple && files.length < 2)}>
          {isAudio ? <FileAudio className="size-4" /> : isTrim ? <Scissors className="size-4" /> : tool.id === 'gif-to-mp4' || tool.id === 'mp4-to-gif' ? <Clapperboard className="size-4" /> : <FileVideo2 className="size-4" />}
          {isMetadata ? t('common.process') : t('common.process')}
        </Button>
        {processing && <Button type="button" variant="outline" onClick={() => abortRef.current?.abort()}>{t('common.cancel')}</Button>}
      </div>

      {processing && <ProgressIndicator progress={progress} />}

      {metadata && (
        <Card className="overflow-auto p-4"><pre className="text-sm leading-7 text-ink" dir="ltr">{JSON.stringify(metadata, null, 2)}</pre></Card>
      )}

      <ResultPanel files={results} />
    </div>
  );
}
