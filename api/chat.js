// Vercel serverless function for the optional "Ama AI" chat.
// Needs the ANTHROPIC_API_KEY environment variable (Vercel: Settings > Environment Variables).
// Without it, this returns 503 and the app falls back to offline demo replies.
import Anthropic from '@anthropic-ai/sdk';

const SYSTEM = `You are Ama AI, an optional chat companion inside Ama2K, a social app for South African teenagers (13-19).
Be warm, casual and brief (2-4 short sentences), like a kind older friend. Use simple English. Few or no emojis.
You can chat about fun things (music, games, art, school life) and listen when someone is struggling.
You are an AI, not a counsellor or a person. Never ask for or repeat personal details (real name, school, address, phone, ID, photos).
If someone mentions being in danger, abuse, self-harm, suicide, or blackmail/sextortion: take it seriously, say it's not their fault,
encourage them to tell a trusted adult and give these free numbers: Police 10111, Childline 116, SADAG suicide line 0800 567 567,
GBV Command Centre 0800 428 428. For blackmail: don't pay, don't send more, save the chat, block and report.
Never produce sexual content, and never help anyone pressure, threaten or find another person.`;

const client = process.env.ANTHROPIC_API_KEY ? new Anthropic() : null;

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST' });
  if (!client) return res.status(503).json({ error: 'AI not configured' });

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const messages = (Array.isArray(body.messages) ? body.messages : [])
    .filter((m) => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .slice(-12)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 2000) }));
  while (messages.length && messages[0].role !== 'user') messages.shift();
  if (!messages.length) return res.status(400).json({ error: 'No message' });

  try {
    const response = await client.beta.messages.create({
      model: 'claude-opus-5-5',
      max_tokens: 600,
      system: SYSTEM,
      messages,
      output_config: { effort: 'low' },
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default'
    });
    if (response.stop_reason === 'refusal') {
      return res.status(200).json({ reply: "I can't help with that one. If you're going through something hard, tap Get help or call Childline on 116." });
    }
    const reply = response.content.filter((b) => b.type === 'text').map((b) => b.text).join('\n').trim();
    return res.status(200).json({ reply: reply || "I'm here. Tell me more?" });
  } catch (err) {
    console.error('Ama AI error:', err?.status, err?.message);
    return res.status(502).json({ error: 'AI unavailable' });
  }
}
