import { auth } from '@clerk/nextjs/server';
import { PriorityFlashcards } from '@/features/personalization/priority-flashcards';
import { listTrainingPhrases } from '@/features/phrases/repo';

export default async function VoiceFlashcardsPage() {
  const { userId } = await auth();
  // Middleware chroni tę stronę; bez konta preferencje po prostu pozostają domyślne.
  return <PriorityFlashcards userId={userId ?? 'anonymous'} phrases={await listTrainingPhrases()} />;
}
