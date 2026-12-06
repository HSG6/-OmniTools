import { PDFDocument, StandardFonts, degrees, rgb } from '@cantoo/pdf-lib';
import * as pdfjs from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import JSZip from 'jszip';
import { replaceExtension } from '@/lib/utils';

pdfjs.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export type PdfPageSelection = number[];

export type PdfOptions = {
  pageNumbers?: string;
  angle?: number;
  password?: string;
  pageNumberText?: string;
  watermarkText?: string;
  imageType?: 'image/png' | 'image/jpeg';
  scale?: number;
};

export type PdfProcessingResult = {
  files: Array<{ name: string; blob: Blob }>;
  details?: Record<string, unknown>;
};

function parsePageNumbers(value: string | undefined, pageCount: number): number[] {
  if (!value?.trim()) return [];
  const indexes = new Set<number>();
  for (const part of value.split(',')) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    if (trimmed.includes('-')) {
      const [startValue, endValue] = trimmed.split('-').map((item) => Number(item.trim()));
      const start = Math.max(1, Math.min(startValue || 1, pageCount));
      const end = Math.max(1, Math.min(endValue || pageCount, pageCount));
      for (let page = Math.min(start, end); page <= Math.max(start, end); page += 1) indexes.add(page - 1);
    } else {
      const page = Number(trimmed);
      if (Number.isInteger(page) && page >= 1 && page <= pageCount) indexes.add(page - 1);
    }
  }
  return [...indexes].sort((a, b) => a - b);
}

async function saveDocument(document: PDFDocument): Promise<Blob> {
  const bytes = await document.save({ useObjectStreams: true, addDefaultPage: false });
  return new Blob([bytes], { type: 'application/pdf' });
}

export async function getPdfDetails(file: File, password?: string) {
  const bytes = await file.arrayBuffer();
  const document = await PDFDocument.load(bytes, password === undefined ? undefined : { password });
  return {
    pageCount: document.getPageCount(),
    title: document.getTitle(),
    author: document.getAuthor(),
    subject: document.getSubject(),
    keywords: document.getKeywords(),
    creator: document.getCreator(),
    producer: document.getProducer(),
    creationDate: document.getCreationDate()?.toISOString(),
    modificationDate: document.getModificationDate()?.toISOString(),
    encrypted: document.isEncrypted,
  };
}

export async function mergePdfs(files: File[]): Promise<PdfProcessingResult> {
  const merged = await PDFDocument.create();
  for (const file of files) {
    const source = await PDFDocument.load(await file.arrayBuffer());
    const pages = await merged.copyPages(source, source.getPageIndices());
    pages.forEach((page) => merged.addPage(page));
  }
  const blob = await saveDocument(merged);
  return { files: [{ name: 'merged-document.pdf', blob }], details: { pageCount: merged.getPageCount() } };
}

export async function splitPdf(file: File, pageNumbers?: string): Promise<PdfProcessingResult> {
  const source = await PDFDocument.load(await file.arrayBuffer());
  const selected = parsePageNumbers(pageNumbers, source.getPageCount());

  if (!selected.length) {
    const zip = new JSZip();
    for (let index = 0; index < source.getPageCount(); index += 1) {
      const output = await PDFDocument.create();
      const [page] = await output.copyPages(source, [index]);
      output.addPage(page);
      const bytes = await output.save();
      zip.file(`page-${String(index + 1).padStart(3, '0')}.pdf`, bytes);
    }
    const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
    return { files: [{ name: replaceExtension(file.name, 'zip'), blob }] };
  }

  const output = await PDFDocument.create();
  const pages = await output.copyPages(source, selected);
  pages.forEach((page) => output.addPage(page));
  const blob = await saveDocument(output);
  return { files: [{ name: replaceExtension(file.name, 'split.pdf'), blob }], details: { pageCount: selected.length } };
}

export async function extractPdfPages(file: File, pageNumbers?: string): Promise<PdfProcessingResult> {
  const source = await PDFDocument.load(await file.arrayBuffer());
  const selected = parsePageNumbers(pageNumbers, source.getPageCount());
  if (!selected.length) throw new Error('PDF_SELECT_PAGES');
  const output = await PDFDocument.create();
  const pages = await output.copyPages(source, selected);
  pages.forEach((page) => output.addPage(page));
  const blob = await saveDocument(output);
  return { files: [{ name: replaceExtension(file.name, 'extracted.pdf'), blob }], details: { pageCount: selected.length } };
}

export async function deletePdfPages(file: File, pageNumbers?: string): Promise<PdfProcessingResult> {
  const source = await PDFDocument.load(await file.arrayBuffer());
  const selected = parsePageNumbers(pageNumbers, source.getPageCount());
  if (!selected.length) throw new Error('PDF_SELECT_PAGES');
  selected.sort((a, b) => b - a).forEach((index) => source.removePage(index));
  if (source.getPageCount() === 0) throw new Error('PDF_MIN_PAGE');
  const blob = await saveDocument(source);
  return { files: [{ name: replaceExtension(file.name, 'pages-deleted.pdf'), blob }], details: { pageCount: source.getPageCount() } };
}

export async function rotatePdf(file: File, angle = 90): Promise<PdfProcessingResult> {
  const document = await PDFDocument.load(await file.arrayBuffer());
  document.getPages().forEach((page) => {
    const current = page.getRotation().angle;
    page.setRotation(degrees((current + angle) % 360));
  });
  const blob = await saveDocument(document);
  return { files: [{ name: replaceExtension(file.name, 'rotated.pdf'), blob }] };
}

export async function reorderPdfPages(file: File, pageNumbers?: string): Promise<PdfProcessingResult> {
  const source = await PDFDocument.load(await file.arrayBuffer());
  const order = parsePageNumbers(pageNumbers, source.getPageCount());
  if (order.length !== source.getPageCount()) throw new Error('PDF_ORDER');
  const output = await PDFDocument.create();
  const pages = await output.copyPages(source, order);
  pages.forEach((page) => output.addPage(page));
  const blob = await saveDocument(output);
  return { files: [{ name: replaceExtension(file.name, 'reordered.pdf'), blob }] };
}

export async function compressPdf(file: File): Promise<PdfProcessingResult> {
  const document = await PDFDocument.load(await file.arrayBuffer());
  document.setTitle('');
  document.setAuthor('');
  document.setSubject('');
  document.setKeywords([]);
  document.setCreator('OmniTools');
  document.setProducer('OmniTools');
  const blob = await saveDocument(document);
  return {
    files: [{ name: replaceExtension(file.name, 'optimized.pdf'), blob }],
    details: { originalSize: file.size, optimizedSize: blob.size },
  };
}

export async function addPageNumbers(file: File, format = 'Page {page} of {total}'): Promise<PdfProcessingResult> {
  const document = await PDFDocument.load(await file.arrayBuffer());
  const font = await document.embedFont(StandardFonts.Helvetica);
  const total = document.getPageCount();
  document.getPages().forEach((page, index) => {
    const text = format.replace('{page}', String(index + 1)).replace('{total}', String(total));
    const textWidth = font.widthOfTextAtSize(text, 9);
    page.drawText(text, {
      x: (page.getWidth() - textWidth) / 2,
      y: 18,
      size: 9,
      font,
      color: rgb(0.35, 0.4, 0.37),
    });
  });
  const blob = await saveDocument(document);
  return { files: [{ name: replaceExtension(file.name, 'numbered.pdf'), blob }] };
}

export async function addPdfWatermark(file: File, text = 'OmniTools'): Promise<PdfProcessingResult> {
  const document = await PDFDocument.load(await file.arrayBuffer());
  const font = await document.embedFont(StandardFonts.HelveticaBold);
  document.getPages().forEach((page) => {
    const size = Math.max(18, Math.min(64, page.getWidth() / 12));
    const textWidth = font.widthOfTextAtSize(text, size);
    page.drawText(text, {
      x: (page.getWidth() - textWidth) / 2,
      y: page.getHeight() / 2,
      size,
      font,
      color: rgb(0.55, 0.58, 0.56),
      opacity: 0.28,
      rotate: degrees(35),
    });
  });
  const blob = await saveDocument(document);
  return { files: [{ name: replaceExtension(file.name, 'watermarked.pdf'), blob }] };
}

export async function protectPdf(file: File, password: string): Promise<PdfProcessingResult> {
  if (!password) throw new Error('PDF_PASSWORD');
  const document = await PDFDocument.load(await file.arrayBuffer());
  document.encrypt({ userPassword: password, ownerPassword: password, algorithm: 'AES-256' });
  const bytes = await document.save({ useObjectStreams: true, addDefaultPage: false });
  const blob = new Blob([bytes], { type: 'application/pdf' });
  return { files: [{ name: replaceExtension(file.name, 'protected.pdf'), blob }] };
}

export async function unlockPdf(file: File, password: string): Promise<PdfProcessingResult> {
  const document = await PDFDocument.load(await file.arrayBuffer(), { password });
  const blob = await saveDocument(document);
  return { files: [{ name: replaceExtension(file.name, 'unlocked.pdf'), blob }] };
}

export async function imagesToPdf(files: File[]): Promise<PdfProcessingResult> {
  const document = await PDFDocument.create();
  const pageWidth = 595.28;
  const pageHeight = 841.89;
  for (const file of files) {
    const imageBytes = await file.arrayBuffer();
    const image = file.type === 'image/png' ? await document.embedPng(imageBytes) : await document.embedJpg(imageBytes);
    const scale = Math.min((pageWidth - 48) / image.width, (pageHeight - 48) / image.height);
    const width = image.width * scale;
    const height = image.height * scale;
    const page = document.addPage([pageWidth, pageHeight]);
    page.drawImage(image, { x: (pageWidth - width) / 2, y: (pageHeight - height) / 2, width, height });
  }
  const blob = await saveDocument(document);
  return { files: [{ name: 'images.pdf', blob }], details: { pageCount: files.length } };
}

export async function pdfToImages(file: File, imageType: 'image/png' | 'image/jpeg' = 'image/png', scale = 1.5): Promise<PdfProcessingResult> {
  const document = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
  const output: Array<{ name: string; blob: Blob }> = [];
  for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
    const page = await document.getPage(pageNumber);
    const viewport = page.getViewport({ scale });
    const canvas = window.document.createElement('canvas');
    canvas.width = Math.ceil(viewport.width);
    canvas.height = Math.ceil(viewport.height);
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas is not available.');
    if (imageType === 'image/jpeg') {
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, canvas.width, canvas.height);
    }
    await page.render({ canvas, canvasContext: context, viewport }).promise;
    const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((value) => (value ? resolve(value) : reject(new Error('Could not encode page image'))), imageType, 0.92));
    output.push({ name: `page-${String(pageNumber).padStart(3, '0')}.${imageType === 'image/jpeg' ? 'jpg' : 'png'}`, blob });
  }
  return { files: output, details: { pageCount: document.numPages } };
}

export async function pdfToText(file: File): Promise<PdfProcessingResult> {
  const document = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
  const pages: string[] = [];
  for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
    const page = await document.getPage(pageNumber);
    const content = await page.getTextContent();
    const lines = new Map<number, string[]>();
    for (const item of content.items) {
      if (!('str' in item)) continue;
      const y = Math.round(item.transform[5]);
      const items = lines.get(y) ?? [];
      items.push(item.str);
      lines.set(y, items);
    }
    const text = [...lines.entries()]
      .sort(([a], [b]) => b - a)
      .map(([, items]) => items.join(' '))
      .join('\n');
    pages.push(text);
  }
  const blob = new Blob([pages.join('\n\n')], { type: 'text/plain;charset=utf-8' });
  return { files: [{ name: replaceExtension(file.name, 'txt'), blob }], details: { pageCount: document.numPages } };
}

function rawImageToPngBlob(data: Uint8Array | Uint8ClampedArray, width: number, height: number, kind: number): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas is not available.');
  const rgba = new Uint8ClampedArray(width * height * 4);
  const source = data instanceof Uint8ClampedArray ? data : new Uint8Array(data.buffer, data.byteOffset, data.byteLength);

  if (kind === 3) {
    rgba.set(source.subarray(0, rgba.length));
  } else if (kind === 2) {
    for (let index = 0; index < width * height; index += 1) {
      rgba[index * 4] = source[index * 3];
      rgba[index * 4 + 1] = source[index * 3 + 1];
      rgba[index * 4 + 2] = source[index * 3 + 2];
      rgba[index * 4 + 3] = 255;
    }
  } else if (kind === 1) {
    const rowBytes = Math.ceil(width / 8);
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const byte = source[y * rowBytes + Math.floor(x / 8)] ?? 255;
        const bit = (byte >> (7 - (x % 8))) & 1;
        const value = bit ? 0 : 255;
        const offset = (y * width + x) * 4;
        rgba[offset] = value;
        rgba[offset + 1] = value;
        rgba[offset + 2] = value;
        rgba[offset + 3] = 255;
      }
    }
  } else {
    throw new Error('Unsupported image encoding.');
  }
  context.putImageData(new ImageData(rgba, width, height), 0, 0);
  return new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Could not encode image'))), 'image/png'));
}

export async function extractImagesFromPdf(file: File): Promise<PdfProcessingResult> {
  const document = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
  const output: Array<{ name: string; blob: Blob }> = [];
  let imageNumber = 0;

  for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
    const page = await document.getPage(pageNumber);
    const operatorList = await page.getOperatorList();
    for (let index = 0; index < operatorList.fnArray.length; index += 1) {
      const fn = operatorList.fnArray[index];
      const isImage = fn === pdfjs.OPS.paintImageXObject || fn === pdfjs.OPS.paintInlineImageXObject || fn === pdfjs.OPS.paintJpegXObject;
      if (!isImage) continue;
      const argument = operatorList.argsArray[index]?.[0];
      if (!argument) continue;
      const object = typeof argument === 'string' ? await page.objs.get(argument) : argument;
      if (!object || typeof object !== 'object') continue;
      const image = object as { width?: number; height?: number; data?: Uint8Array | Uint8ClampedArray; kind?: number };
      if (!image.width || !image.height || !image.data || !image.kind) continue;
      try {
        const blob = await rawImageToPngBlob(image.data, image.width, image.height, image.kind);
        imageNumber += 1;
        output.push({ name: `image-${String(imageNumber).padStart(3, '0')}-page-${pageNumber}.png`, blob });
      } catch {
        // Unsupported image encodings are skipped rather than saved as invalid files.
      }
    }
  }

  if (!output.length) throw new Error('PDF_NO_IMAGES');
  return { files: output, details: { imageCount: output.length } };
}
