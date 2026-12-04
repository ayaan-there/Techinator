/**
 * Observable, orthogonal name features. They are stored as ordinary tags so
 * the question generator can use them exactly like factual dataset tags.
 */
export function nameTags(name) {
  const normalized = name.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
  const letters = [...new Set(normalized.match(/[a-z]/g) ?? [])].sort();
  const initial = normalized.match(/[a-z]/)?.[0] ?? 'unknown';
  const characters = normalized.replace(/[^a-z0-9]/g, '').length;
  const lengthBucket = characters <= 6 ? 'tiny' : characters <= 10 ? 'short' : characters <= 15 ? 'medium' : 'long';
  const words = name.trim().split(/[^A-Za-z0-9]+/).filter(Boolean).length;
  const wordBucket = words <= 1 ? 'one' : words === 2 ? 'two' : 'three-plus';
  return [
    ...letters.map((letter) => `name-letter-${letter}`),
    `name-starts-${initial}`,
    `name-length-${lengthBucket}`,
    `name-words-${wordBucket}`,
    `name-letter-count-${letters.length % 2 === 0 ? 'even' : 'odd'}`,
    ...(name.includes('-') ? ['name-has-hyphen'] : []),
    ...(name.includes('.') ? ['name-has-dot'] : []),
  ];
}
