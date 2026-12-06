import { useMemo, useState } from 'react';
import { Check, Copy, FileCode2, RefreshCw, Sparkles, WandSparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input, Label, Select, Textarea } from '@/components/ui/Field';
import { ResultPanel } from '@/components/tools/ResultPanel';
import { ErrorMessage } from '@/components/tools/ErrorMessage';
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
import { textToBlob } from '@/lib/utils';
import type { ToolDefinition, ToolResultFile } from '@/types/tool';

export function TextTool({ tool }: { tool: ToolDefinition }) {
  const { t } = useTranslation();
  const [value, setValue] = useState('');
  const [secondValue, setSecondValue] = useState('');
  const [caseType, setCaseType] = useState<'upper' | 'lower' | 'title' | 'sentence'>('upper');
  const [encodingDirection, setEncodingDirection] = useState<'encode' | 'decode'>('encode');
  const [loremType, setLoremType] = useState<'paragraphs' | 'sentences' | 'words'>('paragraphs');
  const [loremCount, setLoremCount] = useState(3);
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const stats = useMemo(() => getTextStats(value), [value]);
  const markdown = useMemo(() => (tool.id === 'markdown-previewer' ? renderMarkdown(value) : ''), [tool.id, value]);
  const diff = useMemo(() => (tool.id === 'text-diff-checker' ? compareText(value, secondValue) : null), [tool.id, value, secondValue]);

  const makeResult = (text: string, extension = 'txt') => {
    const blob = textToBlob(text);
    setOutput(text);
    setResults([{ name: `omnitools-output.${extension}`, blob, size: blob.size, type: blob.type }]);
  };

  const [results, setResults] = useState<ToolResultFile[]>([]);

  const run = () => {
    setError('');
    try {
      switch (tool.id) {
        case 'case-converter': makeResult(convertCase(value, caseType)); break;
        case 'text-reverser': makeResult(reverseText(value)); break;
        case 'remove-duplicate-lines': makeResult(removeDuplicateLines(value)); break;
        case 'json-formatter': makeResult(formatJson(value), 'json'); break;
        case 'json-validator': {
          const parsed = JSON.parse(value);
          makeResult(JSON.stringify({ valid: true, type: Array.isArray(parsed) ? 'array' : typeof parsed }, null, 2), 'json');
          break;
        }
        case 'xml-formatter': makeResult(formatXml(value), 'xml'); break;
        case 'url-encoder-decoder': makeResult(encodingDirection === 'encode' ? encodeUrl(value) : decodeUrl(value)); break;
        case 'base64-encoder-decoder': makeResult(encodingDirection === 'encode' ? encodeBase64(value) : decodeBase64(value)); break;
        case 'text-to-slug-converter': makeResult(toSlug(value)); break;
        case 'lorem-ipsum-generator': makeResult(generateLoremIpsum(loremType, loremCount)); break;
        case 'markdown-previewer': makeResult(markdown, 'html'); break;
        case 'word-counter':
        case 'character-counter': makeResult(JSON.stringify(stats, null, 2), 'json'); break;
        case 'text-diff-checker': {
          const text = diff?.differences.map((item) => `${item.type.toUpperCase()}: ${item.value}`).join('\n') ?? '';
          makeResult(text);
          break;
        }
        default: setError(t('common.error'));
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : t('common.error'));
      setOutput('');
      setResults([]);
    }
  };

  const copyOutput = async () => {
    await navigator.clipboard.writeText(output);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  const isCounter = tool.id === 'word-counter' || tool.id === 'character-counter';
  const needsSecond = tool.id === 'text-diff-checker';
  const hasInput = tool.id !== 'lorem-ipsum-generator';

  return (
    <div className="space-y-6">
      {hasInput && (
        <div>
          <Label htmlFor="text-input">{t('forms.text.textInput')}</Label>
          <Textarea id="text-input" value={value} onChange={(event) => setValue(event.target.value)} placeholder={t('forms.text.textInput')} />
        </div>
      )}

      {needsSecond && (
        <div>
          <Label htmlFor="second-text">{t('forms.text.secondText')}</Label>
          <Textarea id="second-text" value={secondValue} onChange={(event) => setSecondValue(event.target.value)} />
        </div>
      )}

      {tool.id === 'case-converter' && (
        <div><Label htmlFor="case-type">{t('forms.text.caseType')}</Label><Select id="case-type" value={caseType} onChange={(event) => setCaseType(event.target.value as typeof caseType)}><option value="upper">{t('forms.text.upper')}</option><option value="lower">{t('forms.text.lower')}</option><option value="title">{t('forms.text.title')}</option><option value="sentence">{t('forms.text.sentence')}</option></Select></div>
      )}

      {(tool.id === 'url-encoder-decoder' || tool.id === 'base64-encoder-decoder') && (
        <div><Label htmlFor="encode-direction">{t('forms.text.direction')}</Label><Select id="encode-direction" value={encodingDirection} onChange={(event) => setEncodingDirection(event.target.value as typeof encodingDirection)}><option value="encode">{t('forms.text.encode')}</option><option value="decode">{t('forms.text.decode')}</option></Select></div>
      )}

      {tool.id === 'lorem-ipsum-generator' && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div><Label htmlFor="lorem-type">{t('forms.text.paragraphs')}</Label><Select id="lorem-type" value={loremType} onChange={(event) => setLoremType(event.target.value as typeof loremType)}><option value="paragraphs">{t('forms.text.paragraphs')}</option><option value="sentences">{t('forms.text.sentences')}</option><option value="words">{t('forms.text.words')}</option></Select></div>
          <div><Label htmlFor="lorem-count">{t('common.value')}</Label><Input id="lorem-count" type="number" min="1" max="100" value={loremCount} onChange={(event) => setLoremCount(Number(event.target.value))} /></div>
        </div>
      )}

      {isCounter && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {[['words', stats.words], ['characters', stats.characters], ['charactersNoSpaces', stats.charactersNoSpaces], ['sentences', stats.sentences], ['paragraphs', stats.paragraphs], ['lines', stats.lines]].map(([key, number]) => (
            <Card key={key} className="p-4"><p className="text-xs text-muted">{t(`forms.text.${key}`)}</p><p className="mt-1 text-2xl font-extrabold text-ink">{number}</p></Card>
          ))}
        </div>
      )}

      {tool.id === 'markdown-previewer' && (
        <div>
          <Label>{t('tools.items.markdown-previewer.name')}</Label>
          <div className="markdown-body min-h-40 rounded-2xl border border-line bg-canvas p-5" dangerouslySetInnerHTML={{ __html: markdown }} />
        </div>
      )}

      {tool.id === 'text-diff-checker' && diff && (
        <Card className="p-4 font-mono text-sm leading-7">
          {diff.differences.map((item, index) => <span key={`${item.type}-${index}`} className={item.type === 'same' ? 'text-ink' : item.type === 'added' ? 'rounded bg-emerald-100 text-emerald-800' : 'rounded bg-red-100 text-red-800'}>{item.value}</span>)}
        </Card>
      )}

      <ErrorMessage message={error} />

      <div className="flex flex-wrap gap-3">
        <Button type="button" onClick={run} disabled={hasInput && !value && tool.id !== 'lorem-ipsum-generator'}>
          {tool.id === 'lorem-ipsum-generator' ? <Sparkles className="size-4" /> : tool.id === 'markdown-previewer' ? <FileCode2 className="size-4" /> : <WandSparkles className="size-4" />}
          {t('common.process')}
        </Button>
        {output && <Button type="button" variant="outline" onClick={copyOutput}>{copied ? <Check className="size-4" /> : <Copy className="size-4" />} {copied ? t('common.copied') : t('common.copy')}</Button>}
        {output && <Button type="button" variant="ghost" onClick={() => { setOutput(''); setResults([]); setValue(''); setSecondValue(''); }}><RefreshCw className="size-4" /> {t('common.startOver')}</Button>}
      </div>

      {output && !isCounter && tool.id !== 'markdown-previewer' && tool.id !== 'text-diff-checker' && (
        <Card className="max-h-80 overflow-auto p-4"><pre className="whitespace-pre-wrap break-words text-sm leading-7 text-ink" dir="auto">{output}</pre></Card>
      )}
      <ResultPanel files={results} />
    </div>
  );
}
