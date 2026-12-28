import { createServer } from 'node:http';
import { appendFile, mkdir, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';

const production = process.argv.includes('--production');
const port = Number(process.env.PORT) || 3000;
const local = path => fileURLToPath(new URL(path, import.meta.url));

const app = express();
app.disable('x-powered-by');
const server = createServer(app);

// ---------- forms ----------
// Submissions are saved as one JSON object per line in data/
const DATA = local('./data');
const save = async (file, entry) => {
  await mkdir(DATA, { recursive: true });
  await appendFile(`${DATA}/${file}.jsonl`, `${JSON.stringify({ at: new Date().toISOString(), ...entry })}\n`);
};
const text = (value, max) => (typeof value === 'string' ? value.trim().slice(0, max) : '');
const validEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

// At most 5 submissions a minute from one address
const recent = new Map();
setInterval(() => recent.clear(), 60_000).unref();
const limit = (req, res, next) => {
  const count = (recent.get(req.ip) ?? 0) + 1;
  recent.set(req.ip, count);
  if (count > 5) return res.status(429).json({ message: 'That is a lot of messages. Please wait a minute and try again.' });
  next();
};

app.use('/api', express.json({ limit: '20kb' }));
app.post('/api/contact', limit, async (req, res) => {
  const b = req.body ?? {};
  const entry = {
    name: text(b.name, 120), email: text(b.email, 200), phone: text(b.phone, 40),
    company: text(b.company, 40), message: text(b.message, 4000),
  };
  if (!entry.name || !entry.message) return res.status(400).json({ message: 'Please add your name and a message.' });
  if (!validEmail(entry.email)) return res.status(400).json({ message: 'Please check your email address.' });
  if (!text(b.website, 10)) await save('messages', entry); // "website" is a hidden field only bots fill in
  res.json({ message: 'Thank you. Your message has reached us.' });
});
app.post('/api/newsletter', limit, async (req, res) => {
  const email = text(req.body?.email, 200);
  if (!validEmail(email)) return res.status(400).json({ message: 'Please check your email address.' });
  await save('newsletter', { email });
  res.json({ message: 'Thank you. You are on the list.' });
});
app.use('/api', (req, res) => res.status(404).json({ message: 'Not found.' }));

// ---------- pages ----------
const tidy = path => (path.length > 1 ? path.replace(/\/+$/, '') : path) || '/';

if (production) {
  if (!existsSync(local('./dist/pages'))) {
    console.error('No build found. Run "npm run build" first.');
    process.exit(1);
  }
  const pages = JSON.parse(await readFile(local('./dist/pages/manifest.json'), 'utf8'));
  // Files in /assets and folders in /media carry a fingerprint of their contents in their name, so they can be cached for good
  for (const folder of ['assets', 'media']) app.use(`/${folder}`, express.static(local(`./dist/client/${folder}`), { immutable: true, maxAge: '1y' }));
  app.use(express.static(local('./dist/client'), { index: false, redirect: false, maxAge: '1d' }));
  app.use((req, res) => {
    const file = Object.hasOwn(pages, tidy(req.path)) ? pages[tidy(req.path)] : null;
    res.status(file ? 200 : 404).set('cache-control', 'no-cache').sendFile(local(`./dist/pages/${file ?? pages['/404']}`));
  });
} else {
  const { createServer: createVite } = await import('vite');
  const vite = await createVite({
    root: local('.'),
    appType: 'custom',
    server: { middlewareMode: true, hmr: { server } },
  });
  // Changing a page or its words refreshes the browser
  vite.watcher.on('change', file => { if (/[\\/]site[\\/]/.test(file)) vite.ws.send({ type: 'full-reload' }); });
  app.use(vite.middlewares);
  app.use(async (req, res, next) => {
    try {
      const { render } = await vite.ssrLoadModule('/site/render.js');
      const path = tidy(req.path);
      const { status, html } = render(path, await readFile(local('./index.html'), 'utf8'));
      res.status(status).type('html').send(await vite.transformIndexHtml(path, html));
    } catch (err) {
      vite.ssrFixStacktrace(err);
      next(err);
    }
  });
}

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const status = err.status ?? 500;
  if (status >= 500) console.error(err);
  res.status(status);
  if (req.path.startsWith('/api')) return res.json({ message: 'That did not go through. Please try again.' });
  res.type('text').send('Something went wrong. Please try again.');
});

server.on('error', err => {
  console.error(err.code === 'EADDRINUSE'
    ? `Port ${port} is already in use. Set PORT to use another one.`
    : err);
  process.exit(1);
});
server.listen(port, () => {
  console.log(`Meridian Holdings (${production ? 'production' : 'development'}): http://localhost:${port}`);
});
