// Every media folder is published under a name that carries a fingerprint of what is in it: /media/straton/cover.webp becomes
// /media/straton.1f3a9c2e/cover.webp. When a film or a picture changes, its address changes with it, so nobody is shown an old copy that
// their browser has kept, and what has not changed can stay in the browser for good. Pages and scripts keep writing the plain address.
import { createHash } from 'node:crypto';
import { mkdir, readdir, readFile, rename } from 'node:fs/promises';
import { join } from 'node:path';

const LOOSE = 'base';   // the folder for files that stand directly in public/media

async function fingerprint(folder, files) {
  const hash = createHash('sha256');
  for (const file of files.sort()) hash.update(file.replaceAll('\\', '/')).update(await readFile(join(folder, file)));
  return hash.digest('hex').slice(0, 8);
}

/** Reads public/media. Returns the published name of every folder */
export async function readNames(media) {
  const names = {}, entries = await readdir(media, { withFileTypes: true });
  await Promise.all(entries.filter(e => e.isDirectory()).map(async e => {
    const inside = await readdir(join(media, e.name), { recursive: true, withFileTypes: true });
    names[e.name] = `${e.name}.${await fingerprint(media, inside.filter(f => f.isFile()).map(f => join(f.parentPath, f.name).slice(media.length + 1)))}`;
  }));
  names[LOOSE] = `${LOOSE}.${await fingerprint(media, entries.filter(e => e.isFile()).map(e => e.name))}`;
  return names;
}

/** Puts the published names into a text. In scripts and styles (page: false) only addresses with a folder are known for certain */
export const withNames = (text, names, page = false) => text.replace(/\/media\/(?:([\w-]+)\/)?/g, (all, folder) =>
  (folder && Object.hasOwn(names, folder) ? `/media/${names[folder]}/` : !folder && page ? `/media/${names[LOOSE]}/` : all));

/** For Vite: the names have to be in the scripts and styles before those get their own fingerprints */
export const mediaNames = names => ({
  name: 'media-names', enforce: 'pre',
  transform: (code, id) => (!id.includes('node_modules') && code.includes('/media/') ? { code: withNames(code, names), map: null } : undefined),
});

/** Gives the folders in the finished site their published names */
export async function renameFolders(media, names) {
  const move = async (from, to) => { for (let tries = 0; ; tries++) try { return await rename(from, to); } catch (err) { if (tries === 20) throw err; await new Promise(r => setTimeout(r, 100)); } };   // Windows holds on to new files for a moment
  await mkdir(join(media, names[LOOSE]));
  for (const e of await readdir(media, { withFileTypes: true })) if (e.isFile()) await move(join(media, e.name), join(media, names[LOOSE], e.name)); else if (e.name !== names[LOOSE]) await move(join(media, e.name), join(media, names[e.name]));
}
