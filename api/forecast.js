// Outlook generator for the Economic Intelligence Center.
// Locked down: fixed model, capped length, text-only prompt, same-site callers only.
const MODEL = 'claude-sonnet-5-5';
const ALLOWED = ['https://economicpulse.jorgesanchez.me', 'https://jorgesanchez.me'];

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const origin = req.headers.origin || '';
  if (origin && !ALLOWED.includes(origin) && !origin.endsWith('.vercel.app')) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  const body = req.body || {};
  const msg = Array.isArray(body.messages) && body.messages[0];
  const prompt = msg && typeof msg.content === 'string' ? msg.content : '';
  if (!prompt || prompt.length > 6000) return res.status(400).json({ error: 'Bad request' });

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({ model: MODEL, max_tokens: 2000, messages: [{ role: 'user', content: prompt }] })
    });
    const data = await response.json();
    res.status(response.ok ? 200 : 502).json(data);
  } catch (error) {
    res.status(500).json({ error: 'Upstream error' });
  }
}
