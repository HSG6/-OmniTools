import type { ToolDefinition } from '@/types/tool';

const imageAccept = 'image/png,image/jpeg,image/webp,image/gif,image/bmp';
const pdfAccept = 'application/pdf';
const videoAccept = 'video/*';
const audioAccept = 'audio/*';

export const tools: ToolDefinition[] = [
  // Image tools
  { id: 'image-compressor', category: 'image', icon: 'ImageDown', keywords: ['compress', 'reduce', 'size', 'jpg', 'png', 'webp'], accept: imageAccept, mimeTypes: ['image/png', 'image/jpeg', 'image/webp'], popular: true },
  { id: 'image-resizer', category: 'image', icon: 'Scaling', keywords: ['resize', 'dimensions', 'scale', 'width', 'height'], accept: imageAccept, mimeTypes: ['image/png', 'image/jpeg', 'image/webp'], popular: true },
  { id: 'image-cropper', category: 'image', icon: 'Crop', keywords: ['crop', 'trim', 'cut', 'area'], accept: imageAccept, mimeTypes: ['image/png', 'image/jpeg', 'image/webp'] },
  { id: 'image-converter', category: 'image', icon: 'RefreshCw', keywords: ['convert', 'format', 'change'], accept: imageAccept, mimeTypes: ['image/png', 'image/jpeg', 'image/webp'], popular: true },
  { id: 'png-to-jpg', category: 'image', icon: 'FileImage', keywords: ['png', 'jpg', 'jpeg', 'convert'], accept: imageAccept, mimeTypes: ['image/png'] },
  { id: 'jpg-to-png', category: 'image', icon: 'FileImage', keywords: ['jpg', 'jpeg', 'png', 'convert'], accept: imageAccept, mimeTypes: ['image/jpeg'] },
  { id: 'webp-converter', category: 'image', icon: 'FileImage', keywords: ['webp', 'convert', 'png', 'jpg'], accept: imageAccept, mimeTypes: ['image/webp'] },
  { id: 'image-to-webp', category: 'image', icon: 'FileImage', keywords: ['webp', 'convert', 'modern', 'format'], accept: imageAccept, mimeTypes: ['image/png', 'image/jpeg'], popular: true },
  { id: 'image-to-base64', category: 'image', icon: 'Binary', keywords: ['base64', 'data uri', 'encode', 'image'], accept: imageAccept, mimeTypes: ['image/png', 'image/jpeg', 'image/webp'] },
  { id: 'base64-to-image', category: 'image', icon: 'ImagePlus', keywords: ['base64', 'data uri', 'decode', 'image'] },
  { id: 'image-metadata-viewer', category: 'image', icon: 'ScanSearch', keywords: ['metadata', 'exif', 'camera', 'info'], accept: imageAccept, mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/tiff'] },
  { id: 'exif-metadata-remover', category: 'image', icon: 'ShieldCheck', keywords: ['exif', 'metadata', 'remove', 'privacy', 'clean'], accept: imageAccept, mimeTypes: ['image/jpeg', 'image/png', 'image/webp'], popular: true },
  { id: 'image-rotator', category: 'image', icon: 'RotateCw', keywords: ['rotate', 'turn', 'degrees'], accept: imageAccept, mimeTypes: ['image/png', 'image/jpeg', 'image/webp'] },
  { id: 'image-flipper', category: 'image', icon: 'FlipHorizontal2', keywords: ['flip', 'mirror', 'horizontal', 'vertical'], accept: imageAccept, mimeTypes: ['image/png', 'image/jpeg', 'image/webp'] },
  { id: 'image-watermark', category: 'image', icon: 'BadgePlus', keywords: ['watermark', 'text', 'brand', 'logo'], accept: imageAccept, mimeTypes: ['image/png', 'image/jpeg', 'image/webp'] },
  { id: 'image-blur-tool', category: 'image', icon: 'ScanFace', keywords: ['blur', 'obscure', 'redact', 'privacy'], accept: imageAccept, mimeTypes: ['image/png', 'image/jpeg', 'image/webp'] },
  { id: 'color-picker', category: 'image', icon: 'Pipette', keywords: ['color', 'picker', 'hex', 'rgb', 'eyedropper'], accept: imageAccept, mimeTypes: ['image/png', 'image/jpeg', 'image/webp'] },
  { id: 'image-grayscale-converter', category: 'image', icon: 'Contrast', keywords: ['grayscale', 'greyscale', 'black white', 'monochrome'], accept: imageAccept, mimeTypes: ['image/png', 'image/jpeg', 'image/webp'] },

  // PDF tools
  { id: 'merge-pdf', category: 'pdf', icon: 'Files', keywords: ['merge', 'combine', 'join', 'pdf'], accept: pdfAccept, mimeTypes: ['application/pdf'], multiple: true, popular: true },
  { id: 'split-pdf', category: 'pdf', icon: 'Split', keywords: ['split', 'separate', 'pages', 'pdf'], accept: pdfAccept, mimeTypes: ['application/pdf'], popular: true },
  { id: 'compress-pdf', category: 'pdf', icon: 'FileArchive', keywords: ['compress', 'reduce', 'size', 'pdf'], accept: pdfAccept, mimeTypes: ['application/pdf'] },
  { id: 'rotate-pdf', category: 'pdf', icon: 'RotateCw', keywords: ['rotate', 'page', 'orientation', 'pdf'], accept: pdfAccept, mimeTypes: ['application/pdf'] },
  { id: 'delete-pdf-pages', category: 'pdf', icon: 'FileMinus2', keywords: ['delete', 'remove', 'pages', 'pdf'], accept: pdfAccept, mimeTypes: ['application/pdf'] },
  { id: 'extract-pdf-pages', category: 'pdf', icon: 'FilePlus2', keywords: ['extract', 'select', 'pages', 'pdf'], accept: pdfAccept, mimeTypes: ['application/pdf'] },
  { id: 'pdf-to-images', category: 'pdf', icon: 'Images', keywords: ['pdf', 'image', 'png', 'jpeg', 'render'], accept: pdfAccept, mimeTypes: ['application/pdf'] },
  { id: 'images-to-pdf', category: 'pdf', icon: 'FileImage', keywords: ['images', 'pdf', 'jpg', 'png', 'convert'], accept: imageAccept, mimeTypes: ['image/png', 'image/jpeg'], multiple: true },
  { id: 'pdf-to-text', category: 'pdf', icon: 'FileType2', keywords: ['pdf', 'text', 'extract', 'ocrless'], accept: pdfAccept, mimeTypes: ['application/pdf'], popular: true },
  { id: 'pdf-page-counter', category: 'pdf', icon: 'Hash', keywords: ['pdf', 'pages', 'count', 'counter'], accept: pdfAccept, mimeTypes: ['application/pdf'] },
  { id: 'pdf-metadata-viewer', category: 'pdf', icon: 'Info', keywords: ['pdf', 'metadata', 'info', 'author', 'title'], accept: pdfAccept, mimeTypes: ['application/pdf'] },
  { id: 'add-page-numbers', category: 'pdf', icon: 'ListOrdered', keywords: ['pdf', 'page', 'numbers', 'footer'], accept: pdfAccept, mimeTypes: ['application/pdf'] },
  { id: 'add-watermark-to-pdf', category: 'pdf', icon: 'Stamp', keywords: ['pdf', 'watermark', 'text', 'stamp'], accept: pdfAccept, mimeTypes: ['application/pdf'] },
  { id: 'protect-pdf', category: 'pdf', icon: 'LockKeyhole', keywords: ['pdf', 'protect', 'password', 'encrypt'], accept: pdfAccept, mimeTypes: ['application/pdf'] },
  { id: 'unlock-pdf', category: 'pdf', icon: 'LockKeyholeOpen', keywords: ['pdf', 'unlock', 'password', 'decrypt'], accept: pdfAccept, mimeTypes: ['application/pdf'] },
  { id: 'reorder-pdf-pages', category: 'pdf', icon: 'ArrowLeftRight', keywords: ['pdf', 'reorder', 'sort', 'move', 'pages'], accept: pdfAccept, mimeTypes: ['application/pdf'] },
  { id: 'extract-images-from-pdf', category: 'pdf', icon: 'ImageDown', keywords: ['pdf', 'images', 'extract', 'save'], accept: pdfAccept, mimeTypes: ['application/pdf'] },

  // Video tools
  { id: 'video-compressor', category: 'video', icon: 'FileVideo2', keywords: ['video', 'compress', 'reduce', 'mp4'], accept: videoAccept, mimeTypes: ['video/mp4', 'video/webm', 'video/quicktime'], popular: true },
  { id: 'video-converter', category: 'video', icon: 'RefreshCw', keywords: ['video', 'convert', 'mp4', 'webm', 'mov'], accept: videoAccept, mimeTypes: ['video/mp4', 'video/webm', 'video/quicktime'], popular: true },
  { id: 'video-to-mp3', category: 'video', icon: 'Music2', keywords: ['video', 'mp3', 'audio', 'extract', 'convert'], accept: videoAccept, mimeTypes: ['video/mp4', 'video/webm', 'video/quicktime'], popular: true },
  { id: 'video-trimmer', category: 'video', icon: 'Scissors', keywords: ['video', 'trim', 'cut', 'clip', 'seconds'], accept: videoAccept, mimeTypes: ['video/mp4', 'video/webm', 'video/quicktime'] },
  { id: 'video-resizer', category: 'video', icon: 'Scaling', keywords: ['video', 'resize', 'dimensions', 'scale'], accept: videoAccept, mimeTypes: ['video/mp4', 'video/webm', 'video/quicktime'] },
  { id: 'video-thumbnail-generator', category: 'video', icon: 'ImagePlus', keywords: ['video', 'thumbnail', 'preview', 'image'], accept: videoAccept, mimeTypes: ['video/mp4', 'video/webm', 'video/quicktime'] },
  { id: 'gif-to-mp4', category: 'video', icon: 'Clapperboard', keywords: ['gif', 'mp4', 'video', 'convert'], accept: 'image/gif', mimeTypes: ['image/gif'] },
  { id: 'mp4-to-gif', category: 'video', icon: 'Clapperboard', keywords: ['mp4', 'gif', 'video', 'convert'], accept: videoAccept, mimeTypes: ['video/mp4', 'video/webm'] },
  { id: 'video-metadata-viewer', category: 'video', icon: 'ScanSearch', keywords: ['video', 'metadata', 'duration', 'dimensions', 'info'], accept: videoAccept, mimeTypes: ['video/mp4', 'video/webm', 'video/quicktime'] },
  { id: 'audio-extractor', category: 'video', icon: 'AudioLines', keywords: ['video', 'audio', 'extract', 'm4a', 'wav'], accept: videoAccept, mimeTypes: ['video/mp4', 'video/webm', 'video/quicktime'] },

  // Audio tools
  { id: 'audio-converter', category: 'audio', icon: 'RefreshCw', keywords: ['audio', 'convert', 'mp3', 'wav', 'm4a'], accept: audioAccept, mimeTypes: ['audio/mpeg', 'audio/wav', 'audio/mp4', 'audio/ogg', 'audio/webm'], popular: true },
  { id: 'audio-compressor', category: 'audio', icon: 'FileAudio', keywords: ['audio', 'compress', 'reduce', 'size'], accept: audioAccept, mimeTypes: ['audio/mpeg', 'audio/wav', 'audio/mp4', 'audio/ogg'] },
  { id: 'audio-trimmer', category: 'audio', icon: 'Scissors', keywords: ['audio', 'trim', 'cut', 'clip', 'seconds'], accept: audioAccept, mimeTypes: ['audio/mpeg', 'audio/wav', 'audio/mp4', 'audio/ogg'] },
  { id: 'audio-merger', category: 'audio', icon: 'Combine', keywords: ['audio', 'merge', 'join', 'combine'], accept: audioAccept, mimeTypes: ['audio/mpeg', 'audio/wav', 'audio/mp4', 'audio/ogg'], multiple: true },
  { id: 'audio-metadata-viewer', category: 'audio', icon: 'ScanSearch', keywords: ['audio', 'metadata', 'duration', 'info'], accept: audioAccept, mimeTypes: ['audio/mpeg', 'audio/wav', 'audio/mp4', 'audio/ogg'] },
  { id: 'wav-to-mp3', category: 'audio', icon: 'FileAudio', keywords: ['wav', 'mp3', 'convert', 'audio'], accept: audioAccept, mimeTypes: ['audio/wav', 'audio/x-wav'], popular: true },
  { id: 'mp3-to-wav', category: 'audio', icon: 'FileAudio', keywords: ['mp3', 'wav', 'convert', 'audio'], accept: audioAccept, mimeTypes: ['audio/mpeg'] },

  // Text tools
  { id: 'word-counter', category: 'text', icon: 'Pilcrow', keywords: ['word', 'count', 'words', 'characters'], popular: true },
  { id: 'character-counter', category: 'text', icon: 'TextCursorInput', keywords: ['character', 'count', 'letters', 'characters'], popular: true },
  { id: 'case-converter', category: 'text', icon: 'CaseSensitive', keywords: ['case', 'upper', 'lower', 'title', 'sentence'] },
  { id: 'text-reverser', category: 'text', icon: 'FlipHorizontal2', keywords: ['reverse', 'backwards', 'text'] },
  { id: 'remove-duplicate-lines', category: 'text', icon: 'ListX', keywords: ['duplicate', 'lines', 'unique', 'deduplicate'] },
  { id: 'text-diff-checker', category: 'text', icon: 'GitCompareArrows', keywords: ['diff', 'compare', 'difference', 'text'] },
  { id: 'lorem-ipsum-generator', category: 'text', icon: 'AlignLeft', keywords: ['lorem', 'ipsum', 'placeholder', 'paragraph'] },
  { id: 'markdown-previewer', category: 'text', icon: 'BookOpen', keywords: ['markdown', 'preview', 'md', 'editor'] },
  { id: 'json-formatter', category: 'text', icon: 'Braces', keywords: ['json', 'format', 'pretty', 'beautify'], popular: true },
  { id: 'json-validator', category: 'text', icon: 'ShieldCheck', keywords: ['json', 'validate', 'check', 'parse'] },
  { id: 'xml-formatter', category: 'text', icon: 'CodeXml', keywords: ['xml', 'format', 'pretty', 'beautify'] },
  { id: 'url-encoder-decoder', category: 'text', icon: 'Link', keywords: ['url', 'encode', 'decode', 'percent'] },
  { id: 'base64-encoder-decoder', category: 'text', icon: 'Binary', keywords: ['base64', 'encode', 'decode'] },
  { id: 'text-to-slug-converter', category: 'text', icon: 'Link2', keywords: ['slug', 'url', 'permalink', 'text'] },

  // Developer tools
  { id: 'uuid-generator', category: 'developer', icon: 'Fingerprint', keywords: ['uuid', 'guid', 'random', 'identifier'], popular: true },
  { id: 'password-generator', category: 'developer', icon: 'KeyRound', keywords: ['password', 'random', 'secure', 'generator'], popular: true },
  { id: 'hash-generator', category: 'developer', icon: 'Hash', keywords: ['hash', 'sha', 'md5', 'digest'] },
  { id: 'jwt-decoder', category: 'developer', icon: 'Ticket', keywords: ['jwt', 'decode', 'token', 'claims'] },
  { id: 'regex-tester', category: 'developer', icon: 'Regex', keywords: ['regex', 'regexp', 'match', 'pattern'], popular: true },
  { id: 'css-minifier', category: 'developer', icon: 'Paintbrush', keywords: ['css', 'minify', 'compress', 'stylesheet'] },
  { id: 'javascript-minifier', category: 'developer', icon: 'FileCode2', keywords: ['javascript', 'js', 'minify', 'compress'] },
  { id: 'html-formatter', category: 'developer', icon: 'FileCode', keywords: ['html', 'format', 'beautify', 'indent'] },
  { id: 'sql-formatter', category: 'developer', icon: 'Database', keywords: ['sql', 'format', 'beautify', 'query'] },
  { id: 'timestamp-converter', category: 'developer', icon: 'Clock3', keywords: ['timestamp', 'epoch', 'unix', 'date', 'convert'] },
  { id: 'cron-expression-helper', category: 'developer', icon: 'CalendarClock', keywords: ['cron', 'schedule', 'expression', 'job'] },
  { id: 'qr-code-generator', category: 'developer', icon: 'QrCode', keywords: ['qr', 'code', 'generate', 'barcode'], popular: true },
  { id: 'qr-code-reader', category: 'developer', icon: 'ScanQrCode', keywords: ['qr', 'reader', 'scan', 'decode'] },

  // Everyday tools
  { id: 'percentage-calculator', category: 'everyday', icon: 'Percent', keywords: ['percentage', 'percent', 'calculator', 'discount'], popular: true },
  { id: 'age-calculator', category: 'everyday', icon: 'CakeSlice', keywords: ['age', 'birthday', 'date', 'calculate'] },
  { id: 'date-difference-calculator', category: 'everyday', icon: 'CalendarRange', keywords: ['date', 'difference', 'days', 'between'] },
  { id: 'unit-converter', category: 'everyday', icon: 'ArrowLeftRight', keywords: ['unit', 'length', 'weight', 'temperature', 'convert'], popular: true },
  { id: 'currency-converter', category: 'everyday', icon: 'CircleDollarSign', keywords: ['currency', 'exchange', 'rate', 'usd', 'eur'], privacy: 'external' },
  { id: 'bmi-calculator', category: 'everyday', icon: 'HeartPulse', keywords: ['bmi', 'body', 'mass', 'index', 'health'] },
  { id: 'time-zone-converter', category: 'everyday', icon: 'Globe2', keywords: ['time', 'zone', 'timezone', 'world', 'clock'] },
  { id: 'random-number-generator', category: 'everyday', icon: 'Dices', keywords: ['random', 'number', 'generator', 'dice'], popular: true },
  { id: 'barcode-generator', category: 'everyday', icon: 'Barcode', keywords: ['barcode', 'code', 'generate', 'code128'] },
];

export const toolMap = Object.fromEntries(tools.map((tool) => [tool.id, tool])) as Record<string, ToolDefinition>;
