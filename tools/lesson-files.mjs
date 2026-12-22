// Helpers for walking the lesson JSON files.
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const PUBLIC_DIR = fileURLToPath(new URL('../public', import.meta.url));

export async function readLessonFiles() {
  const dataDir = join(PUBLIC_DIR, 'data');
  const names = await readdir(dataDir, { recursive: true });
  const files = names.filter((name) => name.endsWith('.json')).sort();
  return Promise.all(
    files.map(async (name) => {
      const path = join(dataDir, name);
      return { name, path, data: JSON.parse(await readFile(path, 'utf8')) };
    }),
  );
}

// Yields every object that has a French text, at any depth.
export function* frenchItems(node) {
  if (Array.isArray(node)) {
    for (const child of node) yield* frenchItems(child);
  } else if (node && typeof node === 'object') {
    if (typeof node.fr === 'string') yield node;
    for (const child of Object.values(node)) yield* frenchItems(child);
  }
}
