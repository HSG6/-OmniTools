export type TextStats = {
  characters: number;
  charactersNoSpaces: number;
  words: number;
  sentences: number;
  paragraphs: number;
  lines: number;
};

export function getTextStats(value: string): TextStats {
  const characters = [...value].length;
  const charactersNoSpaces = [...value.replace(/\s/g, '')].length;
  const words = value.trim() ? value.trim().split(/\s+/u).length : 0;
  const sentences = value.trim() ? (value.match(/[.!?؟।]+(?:\s|$)/gu) ?? []).length || 1 : 0;
  const paragraphs = value.trim() ? value.trim().split(/\n\s*\n/u).length : 0;
  const lines = value ? value.split('\n').length : 0;
  return { characters, charactersNoSpaces, words, sentences, paragraphs, lines };
}

export function convertCase(value: string, style: 'upper' | 'lower' | 'title' | 'sentence'): string {
  if (style === 'upper') return value.toLocaleUpperCase();
  if (style === 'lower') return value.toLocaleLowerCase();
  if (style === 'title') return value.toLocaleLowerCase().replace(/(^|\s|[-_])\p{L}/gu, (letter) => letter.toUpperCase());
  return value
    .toLocaleLowerCase()
    .replace(/(^\s*\p{L})|([.!?؟।]\s+\p{L})/gu, (letter) => letter.toLocaleUpperCase());
}

export function reverseText(value: string): string {
  return value.split('\n').map((line) => [...line].reverse().join('')).join('\n');
}

export function removeDuplicateLines(value: string): string {
  const seen = new Set<string>();
  return value
    .split('\n')
    .filter((line) => {
      const key = line.trim();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .join('\n');
}

export function compareText(first: string, second: string) {
  const left = first.split(/(\s+)/u);
  const right = second.split(/(\s+)/u);
  const rows = Math.max(left.length, right.length);
  const matrix = Array.from({ length: rows + 1 }, () => Array<number>(right.length + 1).fill(0));
  for (let i = left.length - 1; i >= 0; i -= 1) {
    for (let j = right.length - 1; j >= 0; j -= 1) {
      matrix[i][j] = left[i] === right[j] ? matrix[i + 1][j + 1] + 1 : Math.max(matrix[i + 1][j], matrix[i][j + 1]);
    }
  }
  const differences: Array<{ type: 'same' | 'removed' | 'added'; value: string }> = [];
  let i = 0;
  let j = 0;
  while (i < left.length || j < right.length) {
    if (i < left.length && j < right.length && left[i] === right[j]) {
      differences.push({ type: 'same', value: left[i] });
      i += 1;
      j += 1;
    } else if (j < right.length && (i === left.length || matrix[i][j + 1] >= matrix[i + 1][j])) {
      differences.push({ type: 'added', value: right[j] });
      j += 1;
    } else {
      differences.push({ type: 'removed', value: left[i] });
      i += 1;
    }
  }
  const changed = differences.some((item) => item.type !== 'same');
  return { differences, changed };
}

const loremWords = [
  'lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit', 'sed', 'do',
  'eiusmod', 'tempor', 'incididunt', 'ut', 'labore', 'et', 'dolore', 'magna', 'aliqua', 'enim',
  'ad', 'minim', 'veniam', 'quis', 'nostrud', 'exercitation', 'ullamco', 'laboris', 'nisi', 'aliquip',
];

export function generateLoremIpsum(type: 'paragraphs' | 'sentences' | 'words', count: number): string {
  const safeCount = Math.max(1, Math.min(100, Math.floor(count)));
  if (type === 'words') return Array.from({ length: safeCount }, () => loremWords[Math.floor(Math.random() * loremWords.length)]).join(' ');
  const sentence = () => {
    const words = 8 + Math.floor(Math.random() * 10);
    return `${Array.from({ length: words }, () => loremWords[Math.floor(Math.random() * loremWords.length)]).join(' ')}.`;
  };
  if (type === 'sentences') return Array.from({ length: safeCount }, sentence).join(' ');
  return Array.from({ length: safeCount }, () => `${sentence()} ${sentence()}`).join('\n\n');
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&' + 'amp;')
    .replace(/</g, '&' + 'lt;')
    .replace(/>/g, '&' + 'gt;')
    .replace(/"/g, '&' + 'quot;')
    .replace(/'/g, '&' + '#039;');
}

export function renderMarkdown(markdown: string): string {
  const escaped = escapeHtml(markdown.replace(/\r\n/g, '\n'));
  const lines = escaped.split('\n');
  const output: string[] = [];
  let inCode = false;
  let inList = false;
  let paragraph: string[] = [];

  const flushParagraph = () => {
    if (!paragraph.length) return;
    output.push(`<p>${paragraph.join('<br />')}</p>`);
    paragraph = [];
  };
  const closeList = () => {
    if (inList) {
      output.push('</ul>');
      inList = false;
    }
  };

  const inline = (value: string) => value
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/__([^_]+)__/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/_([^_]+)_/g, '<em>$1</em>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" rel="noopener noreferrer" target="_blank">$1</a>');

  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      flushParagraph();
      closeList();
      output.push(inCode ? '</code></pre>' : '<pre><code>');
      inCode = !inCode;
      continue;
    }
    if (inCode) {
      output.push(`${line}\n`);
      continue;
    }
    const heading = line.match(/^(#{1,6})\s+(.+)$/);
    if (heading) {
      flushParagraph();
      closeList();
      const level = heading[1].length;
      output.push(`<h${level}>${inline(heading[2])}</h${level}>`);
      continue;
    }
    if (/^\s*[-*+]\s+/.test(line)) {
      flushParagraph();
      if (!inList) {
        output.push('<ul>');
        inList = true;
      }
      output.push(`<li>${inline(line.replace(/^\s*[-*+]\s+/, ''))}</li>`);
      continue;
    }
    if (!line.trim()) {
      flushParagraph();
      closeList();
      continue;
    }
    if (line.startsWith('> ')) {
      flushParagraph();
      closeList();
      output.push(`<blockquote>${inline(line.slice(2))}</blockquote>`);
      continue;
    }
    paragraph.push(inline(line));
  }
  flushParagraph();
  closeList();
  if (inCode) output.push('</code></pre>');
  return output.join('\n');
}

export function formatJson(value: string, indent = 2): string {
  return JSON.stringify(JSON.parse(value), null, indent);
}

export function formatXml(value: string): string {
  const parser = new DOMParser();
  const document = parser.parseFromString(value, 'application/xml');
  const error = document.querySelector('parsererror');
  if (error) throw new Error(error.textContent || 'Invalid XML');
  const serialized = new XMLSerializer().serializeToString(document.documentElement);
  const formatted = serialized
    .replace(/(>)(<)(\/*)/g, '$1\n$2$3')
    .replace(/\s{2,}/g, ' ')
    .trim();
  return formatted;
}

export function encodeUrl(value: string): string {
  return encodeURIComponent(value);
}

export function decodeUrl(value: string): string {
  return decodeURIComponent(value);
}

export function encodeBase64(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let binary = '';
  bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
  return btoa(binary);
}

export function decodeBase64(value: string): string {
  const normalized = value.replace(/\s/g, '');
  const binary = atob(normalized);
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function toSlug(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '');
}
