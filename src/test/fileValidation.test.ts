import { describe, expect, it } from 'vitest';
import { getMaxFileSize, validateFile } from '@/lib/fileValidation';

describe('file validation', () => {
  it('accepts a valid PNG signature', async () => {
    const bytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
    const file = new File([bytes], 'sample.png', { type: 'image/png' });
    await expect(validateFile(file, ['image/png'], 'image')).resolves.toEqual({ valid: true });
  });

  it('rejects a MIME/signature mismatch', async () => {
    const file = new File([new Uint8Array([0, 1, 2, 3])], 'fake.png', { type: 'image/png' });
    const result = await validateFile(file, ['image/png'], 'image');
    expect(result).toEqual({ valid: false, reason: 'invalidFileType' });
  });

  it('rejects unsupported MIME types and oversized files', async () => {
    const file = new File([new Uint8Array(10)], 'sample.pdf', { type: 'application/pdf' });
    expect((await validateFile(file, ['image/png'], 'image')).valid).toBe(false);
    const large = new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47])], 'large.png', { type: 'image/png' });
    Object.defineProperty(large, 'size', { value: getMaxFileSize('image') + 1 });
    expect((await validateFile(large, ['image/png'], 'image')).valid).toBe(false);
  });
});
