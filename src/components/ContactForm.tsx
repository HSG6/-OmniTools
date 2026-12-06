import { useState, type FormEvent } from 'react';
import { Send } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { Input, Label, Textarea } from '@/components/ui/Field';

export function ContactForm() {
  const { t } = useTranslation();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setStatus('sending');
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message, website }),
      });
      if (!response.ok) throw new Error('contact_failed');
      setStatus('success');
      setName('');
      setEmail('');
      setMessage('');
    } catch {
      setStatus('error');
    }
  };

  return (
    <form onSubmit={submit} className="surface-card mt-10 space-y-4 p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div><Label htmlFor="contact-name">{t('forms.contact.name')}</Label><Input id="contact-name" autoComplete="name" required minLength={2} maxLength={80} value={name} onChange={(event) => setName(event.target.value)} /></div>
        <div><Label htmlFor="contact-email">{t('forms.contact.email')}</Label><Input id="contact-email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} /></div>
      </div>
      <div><Label htmlFor="contact-message">{t('forms.contact.message')}</Label><Textarea id="contact-message" required minLength={10} maxLength={3000} value={message} onChange={(event) => setMessage(event.target.value)} /></div>
      <div className="absolute -start-[9999px]" aria-hidden="true"><Label htmlFor="contact-website">Website</Label><Input id="contact-website" tabIndex={-1} autoComplete="off" value={website} onChange={(event) => setWebsite(event.target.value)} /></div>
      <Button type="submit" loading={status === 'sending'}><Send className="size-4" /> {t('forms.contact.send')}</Button>
      {status === 'success' && <p className="text-sm font-semibold text-brand" role="status">{t('forms.contact.success')}</p>}
      {status === 'error' && <p className="text-sm font-semibold text-red-600" role="alert">{t('forms.contact.unavailable')}</p>}
    </form>
  );
}
