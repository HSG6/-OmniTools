import QRCode from 'qrcode';
import JsBarcode from 'jsbarcode';

export function generateUuid(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function generatePassword(options: { length: number; uppercase: boolean; lowercase: boolean; numbers: boolean; symbols: boolean }): string {
  const pools = [
    options.uppercase ? 'ABCDEFGHJKLMNPQRSTUVWXYZ' : '',
    options.lowercase ? 'abcdefghijkmnopqrstuvwxyz' : '',
    options.numbers ? '23456789' : '',
    options.symbols ? '!@#$%^&*()-_=+[]{};:,.?' : '',
  ].filter(Boolean);
  if (!pools.length) throw new Error('PASSWORD_OPTIONS');
  const all = pools.join('');
  const length = Math.max(4, Math.min(256, options.length));
  const values = new Uint32Array(length);
  crypto.getRandomValues(values);
  const characters = pools.map((pool) => pool[values[0] % pool.length]);
  const result = [...characters];
  for (let index = pools.length; index < length; index += 1) result.push(all[values[index] % all.length]);
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swap = values[index] % (index + 1);
    [result[index], result[swap]] = [result[swap], result[index]];
  }
  return result.join('');
}

export async function hashText(value: string, algorithm: 'SHA-1' | 'SHA-256' | 'SHA-384' | 'SHA-512'): Promise<string> {
  const data = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest(algorithm, data);
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function decodeBase64Url(value: string): string {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(value.length / 4) * 4, '=');
  const binary = atob(normalized);
  return new TextDecoder().decode(Uint8Array.from(binary, (character) => character.charCodeAt(0)));
}

export function decodeJwt(token: string) {
  const parts = token.trim().split('.');
  if (parts.length !== 3) throw new Error('JWT_FORMAT');
  try {
    return { header: JSON.parse(decodeBase64Url(parts[0])), payload: JSON.parse(decodeBase64Url(parts[1])), signature: parts[2] };
  } catch {
    throw new Error('JWT_FORMAT');
  }
}

export function testRegex(pattern: string, flags: string, text: string) {
  let expression: RegExp;
  try {
    expression = new RegExp(pattern, flags.includes('g') ? flags : `${flags}g`);
  } catch (caught) {
    throw new Error(caught instanceof Error ? caught.message : 'REGEX_INVALID');
  }
  const matches: Array<{ value: string; index: number; groups: Record<string, string> }> = [];
  let match: RegExpExecArray | null;
  while ((match = expression.exec(text)) !== null) {
    const groups: Record<string, string> = {};
    if (match.groups) Object.assign(groups, match.groups);
    matches.push({ value: match[0], index: match.index, groups });
    if (match[0] === '') expression.lastIndex += 1;
    if (matches.length > 10000) break;
  }
  return matches;
}

export function minifyCss(value: string): string {
  return value
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{}:;,>~+])\s*/g, '$1')
    .replace(/;}/g, '}')
    .trim();
}

export function minifyJavascript(value: string): string {
  return value
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:])\/\/[^\n]*/g, '$1')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{}();,=:])\s*/g, '$1')
    .trim();
}

export function formatHtml(value: string): string {
  const parser = new DOMParser();
  const document = parser.parseFromString(value, 'text/html');
  const serialized = new XMLSerializer().serializeToString(document.body);
  return serialized
    .replace(/>\s*</g, '>\n<')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

const sqlKeywords = ['select', 'from', 'where', 'join', 'left join', 'right join', 'inner join', 'outer join', 'group by', 'order by', 'having', 'limit', 'offset', 'insert into', 'values', 'update', 'set', 'delete from', 'create table', 'alter table', 'and', 'or', 'as', 'on'];

export function formatSql(value: string): string {
  let result = value.replace(/\s+/g, ' ').trim();
  sqlKeywords.forEach((keyword) => {
    const pattern = new RegExp(`\\s+(${keyword})\\s+`, 'gi');
    result = result.replace(pattern, `\n${keyword.toUpperCase()} `);
  });
  result = result.replace(/\b(select|from|where|group by|order by|having|limit|offset|values|set|join|left join|right join|inner join|outer join|and|or|on)\b/gi, (match) => match.toUpperCase());
  return result.split('\n').map((line) => line.trim()).join('\n').replace(/,\s*/g, ',\n');
}

export function convertTimestamp(value: string) {
  const numeric = Number(value);
  const isMilliseconds = String(Math.trunc(numeric)).length > 10;
  const date = new Date(isMilliseconds ? numeric : numeric * 1000);
  if (Number.isNaN(date.getTime())) throw new Error('TIMESTAMP_INVALID');
  return { timestamp: Math.floor(date.getTime() / 1000), milliseconds: date.getTime(), iso: date.toISOString(), local: date.toLocaleString() };
}

function cronMatchesField(field: string, value: number, min: number, max: number): boolean {
  if (field === '*') return true;
  return field.split(',').some((part) => {
    const [rangeValue, stepValue] = part.split('/');
    const step = Number(stepValue ?? 1);
    if (!Number.isFinite(step) || step < 1) return false;
    let start = min;
    let end = max;
    if (rangeValue !== '*') {
      if (rangeValue.includes('-')) {
        const [a, b] = rangeValue.split('-').map(Number);
        start = a;
        end = b;
      } else {
        start = Number(rangeValue);
        end = stepValue ? max : start;
      }
    }
    if (!Number.isFinite(start) || !Number.isFinite(end)) return false;
    if (value < start || value > end) return false;
    return (value - start) % step === 0;
  });
}

export function explainCron(expression: string, limit = 10) {
  const fields = expression.trim().split(/\s+/);
  if (fields.length !== 5) throw new Error('CRON_FORMAT');
  const [minute, hour, day, month, weekday] = fields;
  const now = new Date();
  const upcoming: string[] = [];
  const cursor = new Date(now);
  cursor.setSeconds(0, 0);
  cursor.setMinutes(cursor.getMinutes() + 1);
  for (let attempts = 0; attempts < 527000 && upcoming.length < limit; attempts += 1) {
    if (
      cronMatchesField(minute, cursor.getMinutes(), 0, 59) &&
      cronMatchesField(hour, cursor.getHours(), 0, 23) &&
      cronMatchesField(day, cursor.getDate(), 1, 31) &&
      cronMatchesField(month, cursor.getMonth() + 1, 1, 12) &&
      cronMatchesField(weekday, cursor.getDay(), 0, 6)
    ) upcoming.push(cursor.toISOString());
    cursor.setMinutes(cursor.getMinutes() + 1);
  }
  return {
    fields: { minute, hour, day, month, weekday },
    explanation: [`minute: ${minute}`, `hour: ${hour}`, `day of month: ${day}`, `month: ${month}`, `day of week: ${weekday}`],
    upcoming,
  };
}

export async function createQrCode(value: string, size = 256): Promise<{ blob: Blob; dataUrl: string }> {
  const dataUrl = await QRCode.toDataURL(value, { width: size, margin: 2, errorCorrectionLevel: 'M', color: { dark: '#18251F', light: '#FFFFFF' } });
  const [header, encoded] = dataUrl.split(',');
  const mime = header.match(/^data:([^;]+)/)?.[1] ?? 'image/png';
  const binary = atob(encoded);
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  const blob = new Blob([bytes], { type: mime });
  return { blob, dataUrl };
}

export async function createBarcodeSvg(value: string): Promise<{ blob: Blob; svg: string }> {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  JsBarcode(svg, value, { format: 'CODE128', lineColor: '#18251F', background: '#FFFFFF', width: 2, height: 70, displayValue: true, margin: 10 });
  const markup = new XMLSerializer().serializeToString(svg);
  const blob = new Blob([markup], { type: 'image/svg+xml' });
  return { blob, svg: markup };
}

