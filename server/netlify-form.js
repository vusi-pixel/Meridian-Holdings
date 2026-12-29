// What the two Netlify functions do. Any answer but 200, 400 and 429 makes the page hand the entry to Netlify Forms instead.
import { THANKS } from './enquiry.js';
import { connected, save } from './supabase.js';

const reply = (status, message) => Response.json({ message }, { status, headers: { 'cache-control': 'no-store' } });

export const formHandler = (kind, read) => async req => {
  if (req.method !== 'POST') return reply(405, 'Not allowed.');
  const raw = await req.text();
  if (raw.length > 20_000) return reply(400, 'That message is too long.');
  let body;
  try { body = JSON.parse(raw); } catch { return reply(400, 'That did not go through. Please try again.'); }
  const { error, bot, entry } = read(body);
  if (error) return reply(400, error);
  if (bot) return reply(200, THANKS[kind]);
  if (!connected(process.env)) return reply(503, 'No database is connected.');
  try {
    await save(kind, entry, process.env);
    return reply(200, THANKS[kind]);
  } catch (err) {
    console.error(err.message);
    return reply(502, 'The database did not answer.');
  }
};
