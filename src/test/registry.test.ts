import { describe, expect, it } from 'vitest';
import en from '@/i18n/locales/en.json';
import ar from '@/i18n/locales/ar.json';
import { categories, tools } from '@/tools/registry';

describe('tool registry', () => {
  it('contains the complete 88-tool catalog', () => {
    expect(tools).toHaveLength(88);
    expect(new Set(tools.map((tool) => tool.id)).size).toBe(88);
  });

  it('keeps the expected category distribution', () => {
    const counts = Object.fromEntries(categories.map((category) => [category.id, tools.filter((tool) => tool.category === category.id).length]));
    expect(counts).toEqual({ image: 18, pdf: 17, video: 10, audio: 7, text: 14, developer: 13, everyday: 9 });
  });

  it('provides unique English and Arabic names and descriptions', () => {
    for (const tool of tools) {
      const english = en.tools.items[tool.id as keyof typeof en.tools.items];
      const arabic = ar.tools.items[tool.id as keyof typeof ar.tools.items];
      expect(english?.name, tool.id).toBeTruthy();
      expect(english?.description, tool.id).toBeTruthy();
      expect(arabic?.name, tool.id).toBeTruthy();
      expect(arabic?.description, tool.id).toBeTruthy();
      expect(english.name).not.toBe(arabic.name);
    }
    expect(new Set(tools.map((tool) => en.tools.items[tool.id as keyof typeof en.tools.items].name)).size).toBe(88);
  });

  it('assigns file tools sensible privacy and MIME metadata', () => {
    for (const tool of tools.filter((item) => item.accept)) {
      expect(tool.accept, tool.id).toBeTruthy();
      expect(tool.mimeTypes?.length, tool.id).toBeGreaterThan(0);
    }
    expect(tools.find((tool) => tool.id === 'currency-converter')?.privacy).toBe('external');
    expect(tools.find((tool) => tool.id === 'image-compressor')?.privacy).toBeUndefined();
  });
});
