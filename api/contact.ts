import { z } from 'zod';

const contactSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(254),
  message: z.string().trim().min(10).max(3000),
  website: z.string().max(0).optional(),
});

const attempts = new Map<string, number[]>();

function isRateLimited(key: string) {
  const now = Date.now();
  const windowStart = now - 15 * 60 * 1000;
  const recent = (attempts.get(key) ?? []).filter((timestamp) => timestamp > windowStart);
  recent.push(now);
  attempts.set(key, recent);
  if (attempts.size > 5000) attempts.clear();
  return recent.length > 5;
}

export default async function handler(
  request: { method?: string; body?: unknown; headers: Record<string, string | string[] | undefined> },
  response: {
    status: (code: number) => { json: (body: unknown) => void };
    setHeader: (name: string, value: string) => void;
  },
) {
  response.setHeader('Cache-Control', 'no-store');
  if (request.method !== 'POST') {
    response.status(405).json({ error: 'method_not_allowed' });
    return;
  }

  const forwarded = request.headers['x-forwarded-for'];
  const ip = (Array.isArray(forwarded) ? forwarded[0] : forwarded?.split(',')[0]) || 'unknown';
  if (isRateLimited(ip)) {
    response.status(429).json({ error: 'rate_limited' });
    return;
  }

  const parsed = contactSchema.safeParse(request.body);
  if (!parsed.success) {
    response.status(400).json({ error: 'invalid_request', fields: parsed.error.flatten().fieldErrors });
    return;
  }

  const webhook = process.env.CONTACT_WEBHOOK_URL;
  if (!webhook) {
    response.status(503).json({ error: 'contact_service_not_configured' });
    return;
  }

  let webhookUrl: URL;
  try {
    webhookUrl = new URL(webhook);
  } catch {
    response.status(503).json({ error: 'contact_service_not_configured' });
    return;
  }
  if (webhookUrl.protocol !== 'https:') {
    response.status(503).json({ error: 'contact_service_not_configured' });
    return;
  }

  try {
    const upstream = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: parsed.data.name,
        email: parsed.data.email,
        message: parsed.data.message,
        source: 'omnitools-contact',
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!upstream.ok) throw new Error('upstream_failed');
    response.status(202).json({ ok: true });
  } catch {
    response.status(502).json({ error: 'contact_delivery_failed' });
  }
}
