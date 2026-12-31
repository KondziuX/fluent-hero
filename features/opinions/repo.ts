import { z } from 'zod';
import file from '@/content/topics.json';

const sentence = z.string().min(1);

const topicSchema = z.object({
  id: z.string().regex(/^OP-\d{2}$/),
  question: sentence,
  pl: sentence,
  pros: z.array(sentence).min(1),
  cons: z.array(sentence).min(1),
  counterargument: sentence,
  constructionIds: z.array(z.string()).min(1),
  sample: z.object({
    opinion: sentence,
    reason: sentence,
    example: sentence,
    reply: sentence,
    summary: sentence,
  }),
});

export type Topic = z.infer<typeof topicSchema>;

export async function listTopics(): Promise<Topic[]> {
  return z.array(topicSchema).parse(file.topics);
}
