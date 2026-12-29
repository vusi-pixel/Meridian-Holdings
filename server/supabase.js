// Saves a form entry in the Supabase database of the live site.
// Needs SUPABASE_URL and SUPABASE_SECRET_KEY, set in Netlify and never in the code (see supabase/README.md).
const TABLE = { contact: 'enquiries', newsletter: 'subscribers' };

export const connected = env => Boolean(env.SUPABASE_URL && env.SUPABASE_SECRET_KEY);

export async function save(kind, entry, env, send = fetch) {
  const key = env.SUPABASE_SECRET_KEY.trim();
  const url = new URL(`/rest/v1/${TABLE[kind]}`, env.SUPABASE_URL.trim());
  if (kind === 'newsletter') url.searchParams.set('on_conflict', 'email');
  const headers = { apikey: key, 'content-type': 'application/json', prefer: `return=minimal${kind === 'newsletter' ? ',resolution=ignore-duplicates' : ''}` };
  if (key.startsWith('eyJ')) headers.authorization = `Bearer ${key}`; // the older kind of key
  const res = await send(url, { method: 'POST', headers, body: JSON.stringify(entry), signal: AbortSignal.timeout(7000) });
  if (!res.ok) throw new Error(`Supabase answered ${res.status}`);
}
