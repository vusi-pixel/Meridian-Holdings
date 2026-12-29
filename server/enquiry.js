// Checks what the two forms send. Shared by the Node server and the Netlify functions.
import { companies } from '../site/content.js';

const COMPANIES = new Set(['meridian', ...companies.map(c => c.slug)]);
const text = (value, max) => (typeof value === 'string' ? value.trim().slice(0, max) : '');
const validEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

export const THANKS = { contact: 'Thank you. Your message has reached us.', newsletter: 'Thank you. You are on the list.' };

// Each returns { error } or { entry }, or { bot: true } when the hidden field only bots fill in has something in it
export function readContact(body) {
  const b = body ?? {};
  const company = text(b.company, 40);
  const entry = {
    name: text(b.name, 120), email: text(b.email, 200).toLowerCase(), phone: text(b.phone, 40),
    company: COMPANIES.has(company) ? company : 'meridian', message: text(b.message, 4000),
  };
  if (!entry.name || !entry.message) return { error: 'Please add your name and a message.' };
  if (!validEmail(entry.email)) return { error: 'Please check your email address.' };
  return text(b.website, 10) ? { bot: true } : { entry };
}

export function readNewsletter(body) {
  const email = text(body?.email, 200).toLowerCase();
  return validEmail(email) ? { entry: { email } } : { error: 'Please check your email address.' };
}
