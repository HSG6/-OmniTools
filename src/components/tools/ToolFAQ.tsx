import { useTranslation } from 'react-i18next';
import type { ToolDefinition } from '@/types/tool';

export function ToolFAQ({ tool }: { tool: ToolDefinition }) {
  const { t } = useTranslation();
  const questions = [
    { question: t('tool.faqQ'), answer: t('tool.faqA') },
    {
      question: t('faq.limitsQ'),
      answer: t('faq.limitsA'),
    },
  ];

  return (
    <section className="mt-10" aria-labelledby={`faq-${tool.id}`}>
      <h2 id={`faq-${tool.id}`} className="mb-4 text-2xl font-extrabold tracking-tight text-ink">{t('tool.faq')}</h2>
      <div className="space-y-3">
        {questions.map((item) => (
          <details key={item.question} className="surface-card group p-5">
            <summary className="cursor-pointer list-none font-semibold text-ink marker:hidden">{item.question}</summary>
            <p className="mt-3 text-sm leading-6 text-muted">{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
