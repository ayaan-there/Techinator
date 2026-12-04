import { writeFile } from 'node:fs/promises';
import { people } from './catalog/people.mjs';
import { languages } from './catalog/languages.mjs';
import { frameworks } from './catalog/frameworks.mjs';
import { tools } from './catalog/tools.mjs';
import { companies } from './catalog/companies.mjs';
import { products } from './catalog/products.mjs';
import { operatingSystems } from './catalog/systems.mjs';
import { nameTags } from './catalog/name-tags.mjs';

const catalog = [...people, ...languages, ...frameworks, ...tools, ...companies, ...products, ...operatingSystems];
const retrievedAt = new Date().toISOString();
const userAgent = 'TechinatorDatasetBuilder/1.0 (https://github.com/ayaan-there/Techinator; educational open-source project)';
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchJson(url, attempts = 3) {
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const response = await fetch(url, { headers: { 'User-Agent': userAgent, Accept: 'application/json' } });
      if (response.status === 404) return null;
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      lastError = error;
      if (attempt < attempts) await pause(400 * attempt);
    }
  }
  console.warn(`Source request failed: ${url} (${lastError instanceof Error ? lastError.message : 'unknown'})`);
  return null;
}

function slug(name) {
  return name.toLowerCase()
    .replaceAll('c++', 'c-plus-plus').replaceAll('c#', 'c-sharp').replaceAll('f#', 'f-sharp')
    .replaceAll('.net', 'dot-net').normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function claimIds(entity, property) {
  return (entity?.claims?.[property] ?? [])
    .map((claim) => claim?.mainsnak?.datavalue?.value)
    .filter((value) => value && typeof value === 'object')
    .map((value) => typeof value.id === 'string' ? value.id : value)
    .filter(Boolean);
}

function yearFromEntity(entity, type) {
  const properties = type === 'person' ? ['P569'] : ['P571', 'P577'];
  for (const property of properties) {
    const values = claimIds(entity, property);
    for (const value of values) {
      if (typeof value === 'object' && typeof value.time === 'string') {
        const year = Number(value.time.match(/^\+?(-?\d+)/)?.[1]);
        if (Number.isInteger(year) && year >= 1800 && year <= 2026) return year;
      }
    }
  }
  return null;
}

function conciseFact(extract, description) {
  const clean = String(extract || description || '').replace(/\s+/g, ' ').trim();
  if (!clean) return null;
  const sentences = clean.match(/[^.!?]+[.!?](?:\s|$)|[^.!?]+$/g)?.map((sentence) => sentence.trim()) ?? [clean];
  let fact = sentences[0] ?? clean;
  if (sentences[1] && `${fact} ${sentences[1]}`.length <= 235) fact = `${fact} ${sentences[1]}`;
  if (fact.length > 238) {
    const shortened = fact.slice(0, 232);
    fact = `${shortened.slice(0, shortened.lastIndexOf(' '))}…`;
  }
  return fact.length >= 12 ? fact : null;
}

const summaries = [];
for (let index = 0; index < catalog.length; index += 10) {
  const items = catalog.slice(index, index + 10);
  const titles = items.map((item) => item.title.replaceAll(' ', '_'));
  const query = new URLSearchParams({
    action: 'query',
    prop: 'extracts|info|pageprops',
    exintro: '1',
    explaintext: '1',
    inprop: 'url',
    redirects: '1',
    titles: titles.join('|'),
    format: 'json',
    formatversion: '2',
  });
  const payload = await fetchJson(`https://en.wikipedia.org/w/api.php?${query}`);
  const aliases = new Map();
  for (const change of [...(payload?.query?.normalized ?? []), ...(payload?.query?.redirects ?? [])]) aliases.set(change.from, change.to);
  const followAliases = (title) => {
    let current = title;
    const seen = new Set();
    while (aliases.has(current) && !seen.has(current)) {
      seen.add(current);
      current = aliases.get(current);
    }
    return current;
  };
  const canonicalTitle = (title) => followAliases(followAliases(title).replaceAll('_', ' '));
  for (const item of items) {
    const title = canonicalTitle(item.title);
    const page = payload?.query?.pages?.find((candidate) => candidate.title === title)
      ?? payload?.query?.pages?.find((candidate) => candidate.title?.toLowerCase() === title.toLowerCase());
    const summary = page && !page.missing ? {
      type: 'standard',
      extract: page.extract,
      wikibase_item: page.pageprops?.wikibase_item,
      content_urls: { desktop: { page: page.fullurl } },
    } : null;
    summaries.push({ item, summary, url: page?.fullurl ?? `https://en.wikipedia.org/wiki/${item.title}` });
  }
  console.log(`Resolved ${Math.min(index + 10, catalog.length)}/${catalog.length} source pages`);
  await pause(250);
}

const qids = [...new Set(summaries.map(({ summary }) => summary?.wikibase_item).filter(Boolean))];
const entities = {};
for (let index = 0; index < qids.length; index += 40) {
  const ids = qids.slice(index, index + 40);
  const query = new URLSearchParams({ action: 'wbgetentities', ids: ids.join('|'), props: 'claims|labels', languages: 'en', format: 'json' });
  const payload = await fetchJson(`https://www.wikidata.org/w/api.php?${query}`);
  Object.assign(entities, payload?.entities ?? {});
}

const countryIds = new Set();
for (const { item, summary } of summaries) {
  if (item.country || !summary?.wikibase_item) continue;
  const entity = entities[summary.wikibase_item];
  const property = item.type === 'person' ? 'P27' : 'P17';
  const id = claimIds(entity, property).find((value) => typeof value === 'string' && value.startsWith('Q'));
  if (id) countryIds.add(id);
}
const countryLabels = {};
const countryQueryIds = [...countryIds];
for (let index = 0; index < countryQueryIds.length; index += 40) {
  const ids = countryQueryIds.slice(index, index + 40);
  const query = new URLSearchParams({ action: 'wbgetentities', ids: ids.join('|'), props: 'labels', languages: 'en', format: 'json' });
  const payload = await fetchJson(`https://www.wikidata.org/w/api.php?${query}`);
  for (const [id, entity] of Object.entries(payload?.entities ?? {})) {
    countryLabels[id] = entity?.labels?.en?.value;
  }
}

const countryNames = {
  'United States of America': 'United States',
  'United Kingdom of Great Britain and Northern Ireland': 'United Kingdom',
  'Russian Federation': 'Russia',
  'Republic of Korea': 'South Korea',
  'People\'s Republic of China': 'China',
};

const entries = [];
const sourceMap = [];
const skipped = [];
for (const { item, summary, url } of summaries) {
  if (!summary || summary.type !== 'standard') {
    skipped.push({ name: item.name, reason: 'Wikipedia summary unavailable or not a standard article' });
    continue;
  }
  const fact = conciseFact(summary.extract, summary.description);
  if (!fact) {
    skipped.push({ name: item.name, reason: 'No verifiable source extract' });
    continue;
  }
  const entity = entities[summary.wikibase_item];
  const year = item.year ?? yearFromEntity(entity, item.type);
  const countryProperty = item.type === 'person' ? 'P27' : 'P17';
  const countryId = claimIds(entity, countryProperty).find((value) => typeof value === 'string' && value.startsWith('Q'));
  const sourceCountry = countryNames[countryLabels[countryId]] ?? countryLabels[countryId];
  const country = item.country ?? sourceCountry ?? 'International';
  const tags = new Set([...item.tags, ...nameTags(item.name)]);
  if (item.open_source === true) tags.add('open-source');
  if (item.open_source === false) tags.add('proprietary');
  if (country === 'India') tags.add('indian');
  if (year !== null) {
    tags.add(`era-${Math.floor(year / 10) * 10}s`);
    tags.add(year < 2000 ? 'before-2000' : 'since-2000');
    tags.add(year > 2010 ? 'after-2010' : '2010-or-earlier');
  }
  const entry = {
    id: item.id ?? slug(item.name),
    name: item.name,
    type: item.type,
    aliases: item.aliases ?? [],
    tags: [...tags].sort(),
    year,
    country,
    open_source: item.open_source ?? null,
    fact,
  };
  entries.push(entry);
  sourceMap.push({ id: entry.id, name: entry.name, wikipedia: url, wikidata: summary.wikibase_item ? `https://www.wikidata.org/wiki/${summary.wikibase_item}` : null });
}

const ids = entries.map((entry) => entry.id);
const names = entries.map((entry) => entry.name.toLowerCase());
if (new Set(ids).size !== ids.length || new Set(names).size !== names.length) {
  const duplicateIds = ids.filter((id, index) => ids.indexOf(id) !== index);
  const duplicateNames = names.filter((name, index) => names.indexOf(name) !== index);
  throw new Error(`Duplicate catalog identities: ids=${[...new Set(duplicateIds)]}; names=${[...new Set(duplicateNames)]}`);
}
if (entries.length < 300) throw new Error(`Only ${entries.length} verified entries; at least 300 required.`);

await writeFile(new URL('../data/entries.json', import.meta.url), `${JSON.stringify(entries, null, 2)}\n`);
await writeFile(new URL('../data/source-map.json', import.meta.url), `${JSON.stringify({ retrievedAt, entries: sourceMap, skipped }, null, 2)}\n`);
const sources = [
  '# Generated dataset source map',
  '',
  `Retrieved: ${retrievedAt}`,
  '',
  'Facts are concise excerpts from the linked Wikipedia REST summaries. Years and countries are curated overrides or Wikidata claims (P569 birth, P571 inception, P577 publication, P27 citizenship, P17 country). Null is used where open-source status is nuanced or inapplicable.',
  '',
  ...sourceMap.map((source) => `- **${source.name}** — [Wikipedia](${source.wikipedia})${source.wikidata ? ` · [Wikidata](${source.wikidata})` : ''}`),
  '',
  `Verified entries: ${entries.length}. Skipped: ${skipped.length}.`,
  '',
];
await writeFile(new URL('../data/SOURCES.generated.md', import.meta.url), sources.join('\n'));
console.log(`Built ${entries.length} verified entries (${skipped.length} skipped).`);
console.log(JSON.stringify(Object.groupBy(entries, (entry) => entry.type), (key, value) => Array.isArray(value) ? value.length : value, 2));
