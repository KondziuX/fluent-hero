import { z } from 'zod';

/** Schemat plików z frazami (content/phrases/*.json). Służy walidacji i późniejszemu importowi. */

export const CATEGORY_IDS = [
  'OPI',
  'ST',
  'PRA',
  'HIS',
  'PRO',
  'REL',
  'TEC',
  'POD',
  'RES',
  'TEL',
] as const;

const text = z.string().trim().min(1);

export const phraseSchema = z.strictObject({
  publicId: z.string().regex(/^PH-\d{4}$/),
  legacyId: z.string().nullable(),
  categoryId: z.enum(CATEGORY_IDS),
  constructionId: z.string().regex(/^CN-(0[1-9]|[12]\d|30)$/),
  level: z.enum(['B1', 'B2']),
  speechAct: z.enum(['statement', 'question', 'follow-up', 'reaction']),
  situation: text,
  pl: text,
  en: text,
  alternatives: z.array(text).min(1),
  transferExamples: z.array(z.strictObject({ pl: text, en: text })).min(2).max(3),
  transferExercise: z.strictObject({ task: text, sampleAnswer: text }),
  quickReaction: z.strictObject({ question: text, sampleAnswer: text }),
});

export const phraseBatchSchema = z
  .strictObject({
    schemaVersion: z.literal(1),
    batch: text,
    status: z.enum(['review', 'approved']),
    phrases: z.array(phraseSchema).min(1),
  })
  .superRefine((batch, ctx) => {
    for (const field of ['publicId', 'en', 'pl'] as const) {
      const seen = new Set<string>();
      for (const phrase of batch.phrases) {
        const value = phrase[field].toLowerCase();
        if (seen.has(value)) {
          ctx.addIssue({ code: 'custom', message: `Powtórzone ${field}: ${phrase[field]}` });
        }
        seen.add(value);
      }
    }
  });

export type Phrase = z.infer<typeof phraseSchema>;
