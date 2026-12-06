import type { ToolResultFile } from '@/types/tool';
import { replaceExtension } from '@/lib/utils';

export type MediaTarget = 'mp4' | 'webm' | 'mov' | 'mp3' | 'wav' | 'm4a' | 'ogg';

export type MediaOptions = {
  target?: MediaTarget;
  quality?: number;
  width?: number;
  height?: number;
  startTime?: number;
  endTime?: number;
  audioBitrate?: number;
  gifFps?: number;
  gifWidth?: number;
};

export type MediaProgress = {
  progress?: number;
  phase?: string;
};

type FFmpegInstance = import('@ffmpeg/ffmpeg').FFmpeg;

let ffmpegInstance: FFmpegInstance | undefined;
let ffmpegLoading: Promise<FFmpegInstance> | undefined;

async function getFFmpeg(): Promise<FFmpegInstance> {
  if (!ffmpegInstance) {
    if (!ffmpegLoading) {
      ffmpegLoading = (async () => {
        const [{ FFmpeg }, { toBlobURL }] = await Promise.all([
          import('@ffmpeg/ffmpeg'),
          import('@ffmpeg/util'),
        ]);
        const instance = new FFmpeg();
        const coreBase = 'https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/esm';
        await instance.load({
          coreURL: await toBlobURL(`${coreBase}/ffmpeg-core.js`, 'text/javascript'),
          wasmURL: await toBlobURL(`${coreBase}/ffmpeg-core.wasm`, 'application/wasm'),
        });
        ffmpegInstance = instance;
        return instance;
      })().catch((error) => {
        ffmpegLoading = undefined;
        throw error;
      });
    }
    ffmpegInstance = await ffmpegLoading;
  }
  return ffmpegInstance;
}

export function resetFFmpeg() {
  try {
    ffmpegInstance?.terminate();
  } catch {
    // The instance may already be terminated.
  }
  ffmpegInstance = undefined;
  ffmpegLoading = undefined;
}

async function runFFmpeg(
  files: File[],
  args: (inputNames: string[], outputName: string) => string[],
  options: { outputExtension: string; onProgress?: (event: MediaProgress) => void; signal?: AbortSignal },
): Promise<ToolResultFile[]> {
  const ffmpeg = await getFFmpeg();
  const progressHandler = ({ progress }: { progress: number }) => options.onProgress?.({ progress: Math.max(0, Math.min(100, progress * 100)) });
  ffmpeg.on('progress', progressHandler);
  const { fetchFile } = await import('@ffmpeg/util');
  const inputNames = files.map((_, index) => `input-${index}.${files[index].name.split('.').pop()?.replace(/[^a-z0-9]/gi, '') || 'bin'}`);
  const outputName = `output.${options.outputExtension}`;
  const written: string[] = [];

  const abort = () => {
    resetFFmpeg();
  };
  options.signal?.addEventListener('abort', abort, { once: true });

  try {
    for (let index = 0; index < files.length; index += 1) {
      await ffmpeg.writeFile(inputNames[index], await fetchFile(files[index]));
      written.push(inputNames[index]);
    }
    const command = args(inputNames, outputName);
    const code = await ffmpeg.exec(command);
    if (code !== 0) throw new Error('MEDIA_PROCESS_FAILED');
    const data = await ffmpeg.readFile(outputName);
    const bytes = typeof data === 'string' ? new TextEncoder().encode(data) : data;
    const blob = new Blob([bytes], { type: options.outputExtension === 'wav' ? 'audio/wav' : options.outputExtension === 'mp3' ? 'audio/mpeg' : options.outputExtension === 'ogg' ? 'audio/ogg' : options.outputExtension === 'm4a' ? 'audio/mp4' : options.outputExtension === 'webm' ? 'video/webm' : 'video/mp4' });
    return [{ name: `converted.${options.outputExtension}`, blob, size: blob.size, type: blob.type }];
  } finally {
    options.signal?.removeEventListener('abort', abort);
    ffmpeg.off('progress', progressHandler);
    for (const name of [...written, outputName]) {
      try {
        await ffmpeg.deleteFile(name);
      } catch {
        // Files may not exist after a failed or cancelled operation.
      }
    }
  }
}

function videoCodecArgs(target: MediaTarget, quality = 75) {
  if (target === 'webm') {
    return ['-c:v', 'libvpx-vp9', '-crf', String(Math.max(10, Math.min(63, Math.round(63 - quality * 0.53)))), '-b:v', '0', '-c:a', 'libopus', '-b:a', '128k'];
  }
  return ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', String(Math.max(18, Math.min(40, Math.round(51 - quality * 0.33)))), '-c:a', 'aac', '-b:a', '128k'];
}

function audioCodecArgs(target: MediaTarget, bitrate = 192) {
  if (target === 'mp3') return ['-c:a', 'libmp3lame', '-b:a', `${bitrate}k`];
  if (target === 'wav') return ['-c:a', 'pcm_s16le'];
  if (target === 'm4a') return ['-c:a', 'aac', '-b:a', `${bitrate}k`];
  if (target === 'ogg') return ['-c:a', 'libvorbis', '-b:a', `${bitrate}k`];
  return ['-c:a', 'libopus', '-b:a', `${bitrate}k`];
}

export async function processMedia(
  toolId: string,
  files: File[],
  options: MediaOptions,
  callbacks: { onProgress?: (event: MediaProgress) => void; signal?: AbortSignal } = {},
): Promise<ToolResultFile[]> {
  const target = options.target ?? 'mp4';
  const signal = callbacks.signal;

  switch (toolId) {
    case 'video-compressor':
      return runFFmpeg(files, (inputs, output) => [
        '-i', inputs[0], '-vf', "scale='min(1280,iw)':-2", ...videoCodecArgs('mp4', options.quality ?? 65), '-movflags', '+faststart', output,
      ], { outputExtension: 'mp4', onProgress: callbacks.onProgress, signal });
    case 'video-converter':
      return runFFmpeg(files, (inputs, output) => [
        '-i', inputs[0], ...videoCodecArgs(target, options.quality ?? 80), '-movflags', '+faststart', output,
      ], { outputExtension: target, onProgress: callbacks.onProgress, signal });
    case 'video-to-mp3':
      return runFFmpeg(files, (inputs, output) => ['-i', inputs[0], '-vn', '-c:a', 'libmp3lame', '-q:a', '3', output], { outputExtension: 'mp3', onProgress: callbacks.onProgress, signal });
    case 'video-trimmer': {
      const start = Math.max(0, options.startTime ?? 0);
      const duration = Math.max(0.1, (options.endTime ?? start + 10) - start);
      return runFFmpeg(files, (inputs, output) => ['-ss', String(start), '-i', inputs[0], '-t', String(duration), ...videoCodecArgs('mp4', 80), output], { outputExtension: 'mp4', onProgress: callbacks.onProgress, signal });
    }
    case 'video-resizer':
      return runFFmpeg(files, (inputs, output) => [
        '-i', inputs[0], '-vf', `scale=${Math.max(2, options.width ?? 1280)}:-2`, ...videoCodecArgs('mp4', 85), output,
      ], { outputExtension: 'mp4', onProgress: callbacks.onProgress, signal });
    case 'gif-to-mp4':
      return runFFmpeg(files, (inputs, output) => ['-i', inputs[0], '-movflags', '+faststart', '-pix_fmt', 'yuv420p', ...videoCodecArgs('mp4', 85), output], { outputExtension: 'mp4', onProgress: callbacks.onProgress, signal });
    case 'mp4-to-gif':
      return runFFmpeg(files, (inputs, output) => [
        '-i', inputs[0], '-vf', `fps=${Math.max(1, options.gifFps ?? 15)},scale=${Math.max(2, options.gifWidth ?? 480)}:-1:flags=lanczos`, '-loop', '0', output,
      ], { outputExtension: 'gif', onProgress: callbacks.onProgress, signal });
    case 'audio-extractor':
      return runFFmpeg(files, (inputs, output) => ['-i', inputs[0], '-vn', '-c:a', 'aac', '-b:a', '192k', output], { outputExtension: 'm4a', onProgress: callbacks.onProgress, signal });
    case 'audio-converter':
      return runFFmpeg(files, (inputs, output) => ['-i', inputs[0], ...audioCodecArgs(target, options.audioBitrate ?? 192), output], { outputExtension: target, onProgress: callbacks.onProgress, signal });
    case 'audio-compressor':
      return runFFmpeg(files, (inputs, output) => ['-i', inputs[0], '-c:a', 'libmp3lame', '-b:a', `${Math.max(32, options.audioBitrate ?? 96)}k`, output], { outputExtension: 'mp3', onProgress: callbacks.onProgress, signal });
    case 'audio-trimmer': {
      const start = Math.max(0, options.startTime ?? 0);
      const duration = Math.max(0.1, (options.endTime ?? start + 10) - start);
      return runFFmpeg(files, (inputs, output) => ['-ss', String(start), '-i', inputs[0], '-t', String(duration), ...audioCodecArgs('mp3', 192), output], { outputExtension: 'mp3', onProgress: callbacks.onProgress, signal });
    }
    case 'audio-merger': {
      if (files.length < 2) throw new Error('MEDIA_MULTIPLE_REQUIRED');
      return runFFmpeg(files, (inputs, output) => [
        ...inputs.flatMap((input) => ['-i', input]),
        '-filter_complex', `${inputs.map((_, index) => `[${index}:a]`).join('')}concat=n=${inputs.length}:v=0:a=1[out]`,
        '-map', '[out]', '-c:a', 'libmp3lame', '-b:a', '192k', output,
      ], { outputExtension: 'mp3', onProgress: callbacks.onProgress, signal });
    }
    case 'wav-to-mp3':
      return runFFmpeg(files, (inputs, output) => ['-i', inputs[0], '-c:a', 'libmp3lame', '-b:a', '192k', output], { outputExtension: 'mp3', onProgress: callbacks.onProgress, signal });
    case 'mp3-to-wav':
      return runFFmpeg(files, (inputs, output) => ['-i', inputs[0], '-c:a', 'pcm_s16le', output], { outputExtension: 'wav', onProgress: callbacks.onProgress, signal });
    default:
      throw new Error('MEDIA_UNSUPPORTED');
  }
}

export async function generateVideoThumbnail(file: File, timeSeconds: number): Promise<ToolResultFile> {
  const url = URL.createObjectURL(file);
  const video = document.createElement('video');
  video.preload = 'metadata';
  video.muted = true;
  video.src = url;
  try {
    await new Promise<void>((resolve, reject) => {
      video.onloadedmetadata = () => resolve();
      video.onerror = () => reject(new Error('MEDIA_UNSUPPORTED'));
    });
    video.currentTime = Math.max(0, Math.min(timeSeconds, Number.isFinite(video.duration) ? video.duration : timeSeconds));
    await new Promise<void>((resolve, reject) => {
      video.onseeked = () => resolve();
      video.onerror = () => reject(new Error('MEDIA_UNSUPPORTED'));
    });
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('CANVAS_UNAVAILABLE');
    context.drawImage(video, 0, 0);
    const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((value) => (value ? resolve(value) : reject(new Error('CANVAS_UNAVAILABLE'))), 'image/png'));
    return { name: replaceExtension(file.name, 'thumbnail.png'), blob, size: blob.size, type: blob.type };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function readMediaMetadata(file: File, type: 'video' | 'audio') {
  const url = URL.createObjectURL(file);
  const element = document.createElement(type);
  element.preload = 'metadata';
  element.src = url;
  try {
    await new Promise<void>((resolve, reject) => {
      element.onloadedmetadata = () => resolve();
      element.onerror = () => reject(new Error('MEDIA_UNSUPPORTED'));
    });
    return {
      name: file.name,
      size: file.size,
      type: file.type,
      duration: element.duration,
      ...(type === 'video' ? { width: element.videoWidth, height: element.videoHeight } : {}),
    };
  } finally {
    URL.revokeObjectURL(url);
  }
}
