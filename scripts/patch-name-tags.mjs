import { readFile, writeFile } from 'node:fs/promises';
import { nameTags } from './catalog/name-tags.mjs';

const url = new URL('../data/entries.json', import.meta.url);
const entries = JSON.parse(await readFile(url, 'utf8'));
for (const entry of entries) {
  entry.tags = [...new Set([...entry.tags, ...nameTags(entry.name)])].sort();
}
await writeFile(url, `${JSON.stringify(entries, null, 2)}\n`);
console.log(`Added observable name-feature tags to ${entries.length} entries; max tags: ${Math.max(...entries.map((entry) => entry.tags.length))}.`);
