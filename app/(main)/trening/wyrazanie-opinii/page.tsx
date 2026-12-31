import { OpinionTrainer } from '@/features/opinions/opinion-trainer';
import { listTopics } from '@/features/opinions/repo';

export default async function OpinionPage() {
  return <OpinionTrainer topics={await listTopics()} />;
}
