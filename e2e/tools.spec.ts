import { expect, test } from '@playwright/test';
import { PDFDocument } from '@cantoo/pdf-lib';
import { tools } from '../src/tools/registry/catalog';

const onePixelPng = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
  'base64',
);

async function createPdf(text: string) {
  const document = await PDFDocument.create();
  const page = document.addPage([300, 200]);
  page.drawText(text, { x: 20, y: 100, size: 18 });
  return Buffer.from(await document.save());
}

function createWav() {
  const sampleRate = 8000;
  const samples = sampleRate / 5;
  const dataSize = samples * 2;
  const buffer = Buffer.alloc(44 + dataSize);
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);
  for (let index = 0; index < samples; index += 1) {
    const sample = Math.sin((2 * Math.PI * 440 * index) / sampleRate) * 0.25;
    buffer.writeInt16LE(Math.round(sample * 32767), 44 + index * 2);
  }
  return buffer;
}

test.describe('tool workflows', () => {
  test('word counter updates live and creates a result', async ({ page }) => {
    await page.goto('/en/tools/word-counter');
    await page.getByLabel('Text input').fill('Hello OmniTools. This is a test.');
    await expect(page.getByText('Words', { exact: true }).locator('..').getByText('6', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Process' }).click();
    await expect(page.getByRole('button', { name: 'Download' })).toBeVisible();
  });

  test('image compressor processes a PNG and offers a download', async ({ page }) => {
    await page.goto('/en/tools/image-compressor');
    await page.locator('input[type="file"]').setInputFiles({ name: 'pixel.png', mimeType: 'image/png', buffer: onePixelPng });
    await expect(page.getByText('pixel.png')).toBeVisible();
    await page.getByRole('button', { name: 'Process' }).click();
    await expect(page.getByRole('button', { name: 'Download' })).toBeVisible({ timeout: 20_000 });
  });

  test('merges two PDF files and offers a download', async ({ page }) => {
    await page.goto('/en/tools/merge-pdf');
    await page.locator('input[type="file"]').setInputFiles([
      { name: 'first.pdf', mimeType: 'application/pdf', buffer: await createPdf('First') },
      { name: 'second.pdf', mimeType: 'application/pdf', buffer: await createPdf('Second') },
    ]);
    await expect(page.getByText('first.pdf')).toBeVisible();
    await page.getByRole('button', { name: 'Process' }).click();
    await expect(page.getByRole('button', { name: 'Download' })).toBeVisible({ timeout: 20_000 });
  });

  test('rotates a PDF and protects another with a password', async ({ page }) => {
    await page.goto('/en/tools/rotate-pdf');
    await page.locator('input[type="file"]').setInputFiles({ name: 'sample.pdf', mimeType: 'application/pdf', buffer: await createPdf('Rotate') });
    await page.getByRole('button', { name: 'Process' }).click();
    await expect(page.getByRole('button', { name: 'Download' })).toBeVisible({ timeout: 20_000 });

    await page.goto('/en/tools/protect-pdf');
    await page.locator('input[type="file"]').setInputFiles({ name: 'protected.pdf', mimeType: 'application/pdf', buffer: await createPdf('Protect') });
    await page.getByLabel('Password', { exact: true }).fill('correct horse battery staple');
    await page.getByLabel('Confirm password').fill('correct horse battery staple');
    await page.getByRole('button', { name: 'Process' }).click();
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download' }).click();
    const protectedDownload = await downloadPromise;
    const protectedPath = test.info().outputPath('protected.pdf');
    await protectedDownload.saveAs(protectedPath);

    await page.goto('/en/tools/unlock-pdf');
    await page.locator('input[type="file"]').setInputFiles({ name: 'protected.pdf', mimeType: 'application/pdf', buffer: Buffer.from(await import('node:fs').then(({ readFileSync }) => readFileSync(protectedPath))) });
    await page.getByLabel('Password', { exact: true }).fill('correct horse battery staple');
    await page.getByRole('button', { name: 'Process' }).click();
    await expect(page.getByRole('button', { name: 'Download' })).toBeVisible({ timeout: 20_000 });
  });

  test('audio converter processes a WAV file with FFmpeg.wasm', async ({ page }) => {
    test.slow();
    test.setTimeout(240_000);
    await page.goto('/en/tools/audio-converter');
    await page.locator('input[type="file"]').setInputFiles({ name: 'tone.wav', mimeType: 'audio/wav', buffer: createWav() });
    await page.getByRole('button', { name: 'Process' }).click();
    await expect(page.getByRole('button', { name: 'Download' })).toBeVisible({ timeout: 180_000 });
  });

  test('video converter processes a browser-generated WebM', async ({ page }) => {
    test.slow();
    test.setTimeout(240_000);
    await page.goto('/en/tools/video-converter');
    const webmBase64 = await page.evaluate(async () => {
      const canvas = document.createElement('canvas');
      canvas.width = 96;
      canvas.height = 64;
      const context = canvas.getContext('2d')!;
      const stream = canvas.captureStream(8);
      const recorder = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp8' });
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (event) => chunks.push(event.data);
      recorder.start();
      context.fillStyle = '#256C58';
      context.fillRect(0, 0, 96, 64);
      await new Promise((resolve) => setTimeout(resolve, 600));
      recorder.stop();
      await new Promise((resolve) => { recorder.onstop = resolve; });
      const blob = new Blob(chunks, { type: 'video/webm' });
      return await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result).split(',')[1]);
        reader.readAsDataURL(blob);
      });
    });
    await page.locator('input[type="file"]').setInputFiles({ name: 'sample.webm', mimeType: 'video/webm', buffer: Buffer.from(webmBase64, 'base64') });
    await page.getByRole('button', { name: 'Process' }).click();
    await expect(page.getByRole('button', { name: 'Download' })).toBeVisible({ timeout: 180_000 });
  });

  test('all 88 registry routes render a tool workspace', async ({ page }) => {
    test.slow();
    for (const tool of tools) {
      const response = await page.goto(`/en/tools/${tool.id}`);
      expect(response?.status(), tool.id).toBeLessThan(400);
      await expect(page.getByRole('heading', { level: 1 }), tool.id).toBeVisible();
      await expect(page.getByText(/Processed locally|Processed securely|Uses an external/), tool.id).toBeVisible();
    }
  });
});
