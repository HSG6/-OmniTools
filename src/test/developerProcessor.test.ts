import { describe, expect, it } from 'vitest';
import {
  convertTimestamp,
  createBarcodeSvg,
  createQrCode,
  decodeJwt,
  explainCron,
  formatHtml,
  formatSql,
  generatePassword,
  generateUuid,
  hashText,
  minifyCss,
  minifyJavascript,
  testRegex,
} from '@/services/developerProcessor';

function jwtPart(value: object) {
  return btoa(JSON.stringify(value)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

describe('developer tools', () => {
  it('generates valid UUID v4 identifiers', () => {
    const value = generateUuid();
    expect(value).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
  });

  it('generates passwords using the selected character sets', () => {
    const password = generatePassword({ length: 32, uppercase: true, lowercase: true, numbers: true, symbols: true });
    expect(password).toHaveLength(32);
    expect(password).toMatch(/[A-Z]/);
    expect(password).toMatch(/[a-z]/);
    expect(password).toMatch(/[0-9]/);
    expect(password).toMatch(/[^A-Za-z0-9]/);
  });

  it('hashes text with SHA-256', async () => {
    await expect(hashText('omnitools', 'SHA-256')).resolves.toBe('ad24bc93a3af6667b6bcf92a10decf3304f95dfcc61e6e45f030d5a78ec6969a');
  });

  it('decodes JWT header and payload without claiming signature verification', () => {
    const token = `${jwtPart({ alg: 'HS256', typ: 'JWT' })}.${jwtPart({ sub: '42' })}.signature`;
    expect(decodeJwt(token)).toEqual({ header: { alg: 'HS256', typ: 'JWT' }, payload: { sub: '42' }, signature: 'signature' });
    expect(() => decodeJwt('invalid')).toThrow('JWT_FORMAT');
  });

  it('finds all regex matches and named groups', () => {
    const matches = testRegex('(?<word>omni)', 'gi', 'Omni omni');
    expect(matches).toHaveLength(2);
    expect(matches[0].groups.word).toBe('Omni');
  });

  it('minifies CSS and JavaScript', () => {
    expect(minifyCss('a { color: red; }')).toBe('a{color:red}');
    expect(minifyJavascript('const value = 1; // comment')).toBe('const value=1;');
  });

  it('formats HTML and SQL', () => {
    expect(formatHtml('<div><span>text</span></div>')).toContain('\n');
    expect(formatSql('select * from users where id = 1')).toContain('SELECT');
  });

  it('converts Unix timestamps to ISO dates', () => {
    expect(convertTimestamp('1712345678').iso).toBe('2024-04-05T19:34:38.000Z');
  });

  it('explains and previews a five-field cron expression', () => {
    const result = explainCron('0 12 * * *');
    expect(result.fields.hour).toBe('12');
    expect(result.upcoming.length).toBeGreaterThan(0);
  });

  it('creates a real QR PNG and Code 128 SVG', async () => {
    const qr = await createQrCode('https://github.com/HSG6/OmniTools', 128);
    expect(qr.blob.type).toBe('image/png');
    expect(qr.blob.size).toBeGreaterThan(100);
    const barcode = await createBarcodeSvg('OMNI123');
    expect(barcode.svg).toContain('<svg');
    expect(barcode.svg).toContain('OMNI123');
  });
});
