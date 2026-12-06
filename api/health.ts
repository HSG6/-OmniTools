export default function handler(
  request: { method?: string },
  response: {
    status: (code: number) => { json: (body: unknown) => void };
    setHeader: (name: string, value: string) => void;
  },
) {
  response.setHeader('Cache-Control', 'no-store');
  if (request.method !== 'GET') {
    response.status(405).json({ error: 'method_not_allowed' });
    return;
  }
  response.status(200).json({ status: 'ok', service: 'omnitools', timestamp: new Date().toISOString() });
}
