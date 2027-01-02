export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const key = process.env.OPENAI_API_KEY;
  if (!key) return res.status(503).json({ error: 'OPENAI_API_KEY is not configured on the server.' });
  const { message, language = 'ar', context = {} } = req.body || {};
  if (typeof message !== 'string' || !message.trim()) return res.status(400).json({ error: 'Message is required.' });
  if (message.length > 12000) return res.status(413).json({ error: 'Message is too long.' });

  try {
    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-4.1-mini',
        instructions: `You are NAJAH, a practical personal productivity assistant. Reply in ${language === 'ar' ? 'Arabic' : 'English'}. Help the user plan goals, break large goals into nested milestones, organize tasks and reason about their personal finance records. Be clear and actionable. Do not claim to have changed app data; you can only suggest changes. Treat the supplied context as private user data and do not expose it unnecessarily.`,
        input: `User context (JSON):\n${JSON.stringify(context).slice(0, 18000)}\n\nUser message:\n${message.trim()}`
      })
    });
    const data = await response.json();
    if (!response.ok) {
      const detail = data?.error?.message || 'AI provider request failed.';
      return res.status(response.status >= 500 ? 502 : response.status).json({ error: detail });
    }
    const reply = data.output?.flatMap(item => item.content || []).filter(part => part.type === 'output_text').map(part => part.text).join('\n').trim();
    return res.status(200).json({ reply: reply || 'No text response was returned.' });
  } catch {
    return res.status(502).json({ error: 'Could not reach the AI provider.' });
  }
}
