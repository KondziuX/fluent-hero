import { listTrainingPhrases } from '@/features/phrases/repo';
import { ReactionTrainer } from '@/features/reaction/reaction-trainer';

export default async function QuickReactionPage() {
  return <ReactionTrainer phrases={await listTrainingPhrases()} />;
}
