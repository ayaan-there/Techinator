import { z } from 'zod';

const plainText = (max: number) => z.string().trim().min(1).max(max).refine(
  (value) => [...value].every((character) => {
    const code = character.charCodeAt(0);
    return code > 31 && code !== 127;
  }),
  'Control characters are not allowed',
);
const entryId = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(80);
const honeypot = z.object({ website: z.literal('').optional() }).strict();

export const resultSchema = honeypot.extend({
  entryId,
  entryName: plainText(100),
  outcome: z.enum(['win', 'stumped']),
  questions: z.number().int().min(0).max(100),
});

export const submissionSchema = honeypot.extend({
  name: plainText(100),
  type: z.enum(['person', 'tool', 'language', 'company', 'product', 'framework', 'os']),
  note: plainText(500),
});

export const networkSchema = honeypot.extend({
  entryId,
  entryName: plainText(100),
  handle: plainText(120),
  role: plainText(80),
  mode: z.enum(['open-to-work', 'hiring', 'networking']),
  consent: z.literal(true),
});

export const deleteNetworkSchema = z.object({
  deleteToken: z.string().min(20).max(200),
}).strict();

export const networkQuerySchema = z.object({
  entryId: entryId.optional(),
  mode: z.enum(['open-to-work', 'hiring', 'networking']).optional(),
}).strict();

export const entryParamsSchema = z.object({ entryId }).strict();
