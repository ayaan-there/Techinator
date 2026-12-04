export const e = (name, title, tags, options = {}) => ({ name, title, tags, ...options });
export const group = (type, commonTags, items, commonOptions = {}) => items.map((item) => ({
  ...commonOptions,
  ...item,
  type,
  tags: [...new Set([...commonTags, ...item.tags])],
}));
