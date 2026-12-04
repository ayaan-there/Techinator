import { readFile } from 'node:fs/promises';
import Ajv2020 from 'ajv/dist/2020.js';
import schema from '../data/entry.schema.json' with { type: 'json' };

const entries: unknown = JSON.parse(await readFile(new URL('../data/entries.json', import.meta.url), 'utf8'));
const ajv = new Ajv2020({ allErrors: true, strict: true });
const validate = ajv.compile(schema);

if (!validate(entries)) {
  console.error(ajv.errorsText(validate.errors, { separator: '\n' }));
  process.exitCode = 1;
} else if (Array.isArray(entries)) {
  const ids = entries.map((entry) => (entry as { id: string }).id);
  const names = entries.map((entry) => (entry as { name: string }).name.toLocaleLowerCase());
  if (new Set(ids).size !== ids.length || new Set(names).size !== names.length) {
    console.error('Dataset contains duplicate ids or names.');
    process.exitCode = 1;
  } else {
    console.log(`Validated ${ids.length} unique dataset entries.`);
  }
}
