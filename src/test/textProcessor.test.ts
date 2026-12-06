import { describe, expect, it } from 'vitest';
import {
  compareText,
  convertCase,
  decodeBase64,
  decodeUrl,
  encodeBase64,
  encodeUrl,
  formatJson,
  formatXml,
  generateLoremIpsum,
  getTextStats,
  removeDuplicateLines,
  renderMarkdown,
  reverseText,
  toSlug,
} from '@/services/textProcessor';

describe('text processing tools', () => {
  it('counts words, characters, sentences, paragraphs and lines', () => {
    const stats = getTextStats('Hello world.\n\nSecond paragraph!');
    expect(stats.words).toBe(4);
    expect(stats.characters).toBe(31);
    expect(stats.sentences).toBe(2);
    expect(stats.paragraphs).toBe(2);
    expect(stats.lines).toBe(3);
  });

  it.each([
    ['upper', 'hello world', 'HELLO WORLD'],
    ['lower', 'Hello World', 'hello world'],
    ['title', 'hello world', 'Hello World'],
    ['sentence', 'hello world. second line', 'Hello world. Second line'],
  ] as const)('converts case using %s', (style, input, expected) => {
    expect(convertCase(input, style)).toBe(expected);
  });

  it('reverses each line without changing line boundaries', () => {
    expect(reverseText('abc\ndef')).toBe('cba\nfed');
  });

  it('removes duplicate lines while preserving first-seen order', () => {
    expect(removeDuplicateLines('a\nb\na\nc\nb')).toBe('a\nb\nc');
  });

  it('reports additions and removals in a text diff', () => {
    const result = compareText('one two three', 'one four three');
    expect(result.changed).toBe(true);
    expect(result.differences.some((item) => item.type === 'added' && item.value === 'four')).toBe(true);
    expect(result.differences.some((item) => item.type === 'removed' && item.value === 'two')).toBe(true);
  });

  it('generates the requested placeholder type', () => {
    expect(generateLoremIpsum('words', 8).split(' ')).toHaveLength(8);
    expect(generateLoremIpsum('sentences', 3).split('. ')).toHaveLength(3);
    expect(generateLoremIpsum('paragraphs', 2)).toContain('\n\n');
  });

  it('renders safe Markdown and escapes raw HTML', () => {
    const html = renderMarkdown('# Title\n\n**bold**\n\n<script>alert(1)</script>');
    expect(html).toContain('<h1>Title</h1>');
    expect(html).toContain('<strong>bold</strong>');
    expect(html).not.toContain('<script>');
    expect(html).toContain('&' + 'lt;script' + '&' + 'gt;');
  });

  it('formats and validates JSON', () => {
    expect(formatJson('{"a":1}')).toBe('{\n  "a": 1\n}');
    expect(() => formatJson('{bad}')).toThrow();
  });

  it('formats valid XML and rejects invalid XML', () => {
    expect(formatXml('<root><item>value</item></root>')).toContain('\n');
    expect(() => formatXml('<root>')).toThrow();
  });

  it('encodes and decodes URLs', () => {
    expect(encodeUrl('a b&c')).toBe('a%20b%26c');
    expect(decodeUrl('a%20b%26c')).toBe('a b&c');
  });

  it('encodes and decodes UTF-8 Base64', () => {
    const encoded = encodeBase64('مرحبا OmniTools');
    expect(encoded).toBe('2YXYsdit2KjYpyBPbW5pVG9vbHM=');
    expect(decodeBase64(encoded)).toBe('مرحبا OmniTools');
  });

  it('creates URL-safe slugs', () => {
    expect(toSlug('  Hello, OmniTools! 2026  ')).toBe('hello-omnitools-2026');
  });
});
