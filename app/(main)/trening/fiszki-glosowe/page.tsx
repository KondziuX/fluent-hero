import { connection } from 'next/server';
import { listTrainingPhrases } from '@/features/phrases/repo';
import { FlashcardSession } from '@/features/training/flashcard-session';
import { selectPhrases } from '@/features/training/session';

export default async function VoiceFlashcardsPage() {
  // Każde wejście losuje nowy zestaw, więc strona nie może być statyczna.
  await connection();
  const phrases = selectPhrases(await listTrainingPhrases());

  return <FlashcardSession key={phrases.map((p) => p.publicId).join()} phrases={phrases} />;
}
