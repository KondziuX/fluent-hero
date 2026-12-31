import { z } from 'zod';
import file from '@/content/conversations.json';

const turnSchema = z.object({
  en: z.string().min(1),
  goal: z.string().min(1),
  constructionIds: z.array(z.string()).min(1),
  samples: z.array(z.string().min(1)).min(2).max(3),
});

const scenarioSchema = z.object({
  id: z.string().regex(/^SC-\d{2}$/),
  title: z.string().min(1),
  role: z.string().min(1),
  situation: z.string().min(1),
  goal: z.string().min(1),
  checklist: z.array(z.string().min(1)).min(1),
  turns: z.array(turnSchema).min(1),
});

export type Turn = z.infer<typeof turnSchema>;
export type Scenario = z.infer<typeof scenarioSchema>;

export async function listScenarios(): Promise<Scenario[]> {
  return z.array(scenarioSchema).parse(file.scenarios);
}
