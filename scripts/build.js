// Builds the browser files with Vite, then writes every page as finished HTML.
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import { render, routes, missing } from '../site/render.js';
import { mediaNames, readNames, renameFolders, withNames } from './media.js';

const local = path => fileURLToPath(new URL(`../${path}`, import.meta.url));

await rm(local('dist'), { recursive: true, force: true });
const names = await readNames(local('public/media'));
await build({ root: local('.'), build: { outDir: 'dist/client' }, logLevel: 'warn', plugins: [mediaNames(names)] });
await renameFolders(local('dist/client/media'), names);

const template = await readFile(local('dist/client/index.html'), 'utf8');
await rm(local('dist/client/index.html'));
await mkdir(local('dist/pages'), { recursive: true });

const manifest = {};
for (const { path } of [...routes, missing]) {
  const file = `${path === '/' ? 'home' : path.slice(1).replaceAll('/', '--')}.html`;
  await writeFile(local(`dist/pages/${file}`), withNames(render(path, template).html, names, true));
  manifest[path] = file;
}
await writeFile(local('dist/pages/manifest.json'), JSON.stringify(manifest, null, 2));

// The same site for static hosts such as Netlify (publish dist/site): every page at its own address,
// and the two forms also known to Netlify Forms, which takes over when the database cannot (see setUpForm in src/motion.js)
const FORMS = {
  '/api/contact': ['contact', 'Thank you. Your message has reached us.', ' netlify-honeypot="website"'],
  '/api/newsletter': ['newsletter', 'Thank you. You are on the list.', ''],
};
const forNetlify = html => html.replace(/<form data-form="([^"]+)"([^>]*)>/g, (tag, api, rest) => {
  const [name, thanks, honeypot] = FORMS[api];
  return `<form data-form="${api}" name="${name}" data-netlify="true"${honeypot} data-thanks="${thanks}"${rest}><input type="hidden" name="form-name" value="${name}">`;
});
await cp(local('dist/client'), local('dist/site'), { recursive: true });
for (const [path, file] of Object.entries(manifest)) {
  const target = path === '/' ? 'index.html' : path === missing.path ? '404.html' : `${path.slice(1)}.html`;
  await mkdir(dirname(local(`dist/site/${target}`)), { recursive: true });
  await writeFile(local(`dist/site/${target}`), forNetlify(await readFile(local(`dist/pages/${file}`), 'utf8')));
}
console.log(`Built ${routes.length + 1} pages.`);
