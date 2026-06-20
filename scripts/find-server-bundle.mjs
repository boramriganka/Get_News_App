// Utility: locate the React Router server bundle regardless of whether the
// Vercel preset (which puts it in a named subdir) or plain mode was used.
import { existsSync, readdirSync } from 'fs';
import { resolve } from 'path';

export function findServerBundle() {
  const root = new URL('..', import.meta.url).pathname;

  // Plain build (RR_NO_PRESET=1 or @react-router-serve mode)
  const plain = resolve(root, 'build/server/index.js');
  if (existsSync(plain)) return plain;

  // Vercel preset build — server bundle in a hashed subdir
  const serverDir = resolve(root, 'build/server');
  if (!existsSync(serverDir)) throw new Error(`build/server not found at ${serverDir}`);

  const subdir = readdirSync(serverDir).find((d) => {
    const candidate = resolve(serverDir, d, 'index.js');
    return existsSync(candidate);
  });
  if (!subdir) throw new Error('Could not locate server bundle in build/server/');

  return resolve(serverDir, subdir, 'index.js');
}
