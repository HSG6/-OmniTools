const MAX_FILE_SIZES = {
  image: 25 * 1024 * 1024,
  pdf: 100 * 1024 * 1024,
  video: 750 * 1024 * 1024,
  audio: 250 * 1024 * 1024,
  default: 25 * 1024 * 1024,
} as const;

export type FileKind = keyof typeof MAX_FILE_SIZES;

export function getMaxFileSize(kind: FileKind): number {
  return MAX_FILE_SIZES[kind];
}

function startsWith(bytes: Uint8Array, signature: number[], offset = 0): boolean {
  return signature.every((value, index) => bytes[offset + index] === value);
}

function hasText(bytes: Uint8Array, text: string, offset = 0): boolean {
  return text.split('').every((character, index) => bytes[offset + index] === character.charCodeAt(0));
}

async function readBlobBytes(blob: Blob): Promise<Uint8Array> {
  if (typeof blob.arrayBuffer === 'function') {
    return new Uint8Array(await blob.arrayBuffer());
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(new Uint8Array(reader.result as ArrayBuffer));
    reader.onerror = () => reject(reader.error ?? new Error('Could not read file'));
    reader.readAsArrayBuffer(blob);
  });
}

export async function hasValidSignature(file: File): Promise<boolean> {
  const head = await readBlobBytes(file.slice(0, 32));
  if (head.length < 4) return false;

  const isPng = startsWith(head, [0x89, 0x50, 0x4e, 0x47]);
  const isJpeg = startsWith(head, [0xff, 0xd8, 0xff]);
  const isGif = hasText(head, 'GIF8');
  const isPdf = hasText(head, '%PDF');
  const isRiff = hasText(head, 'RIFF') && hasText(head, 'WEBP', 8);
  const isWav = hasText(head, 'RIFF') && hasText(head, 'WAVE', 8);
  const isOgg = hasText(head, 'OggS');
  const isMp3 = hasText(head, 'ID3') || (head[0] === 0xff && (head[1] & 0xe0) === 0xe0);
  const isFtyp = hasText(head, 'ftyp', 4);
  const isWebm = startsWith(head, [0x1a, 0x45, 0xdf, 0xa3]);
  const isMatroska = isWebm;
  const isZip = startsWith(head, [0x50, 0x4b, 0x03, 0x04]);
  const isBmp = startsWith(head, [0x42, 0x4d]);

  const signatureKnown =
    isPng ||
    isJpeg ||
    isGif ||
    isPdf ||
    isRiff ||
    isWav ||
    isOgg ||
    isMp3 ||
    isFtyp ||
    isMatroska ||
    isZip ||
    isBmp;

  if (file.type === 'image/png') return isPng;
  if (file.type === 'image/jpeg') return isJpeg;
  if (file.type === 'image/gif') return isGif;
  if (file.type === 'image/webp') return isRiff;
  if (file.type === 'application/pdf') return isPdf;
  if (file.type === 'audio/wav' || file.type === 'audio/x-wav') return isWav;
  if (file.type === 'audio/ogg') return isOgg;
  if (file.type === 'audio/mpeg') return isMp3;
  if (file.type === 'video/mp4' || file.type === 'video/quicktime') return isFtyp;
  if (file.type === 'video/webm') return isMatroska;
  if (file.type === 'audio/mp4' || file.type === 'audio/x-m4a') return isFtyp;
  if (file.type === 'image/bmp') return isBmp;

  if (!signatureKnown) {
    // Formats without a reliable magic number are checked by extension below.
    return /\.[a-z0-9]{2,8}$/i.test(file.name);
  }

  return true;
}

export async function validateFile(file: File, allowedMimeTypes: string[] | undefined, kind: FileKind = 'default') {
  const maxSize = getMaxFileSize(kind);
  if (file.size > maxSize) {
    return { valid: false, reason: 'fileTooLarge' as const, maxSize };
  }
  if (allowedMimeTypes && !allowedMimeTypes.includes(file.type)) {
    return { valid: false, reason: 'invalidFileType' as const };
  }
  if (!(await hasValidSignature(file))) {
    return { valid: false, reason: 'invalidFileType' as const };
  }
  return { valid: true as const };
}
