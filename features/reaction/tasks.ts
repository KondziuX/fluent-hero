/** Buduje zadania Transferu i Szybkiej reakcji z zatwierdzonych fraz. Czyste funkcje. */
import type { TrainingPhrase } from '@/features/phrases/repo';
import { splitByMarkers } from '@/features/phrases/highlight';
import { SESSION_SIZE, selectPhrases } from '@/features/training/session';

export type Exercise = 'transfer' | 'reaction';
export const MIXED = 'mixed';

export type Task = {
  id: string;
  constructionId: string;
  pattern: string;
  patternPl: string;
  /** Transfer: polecenie po polsku. Reakcja: pytanie po angielsku. */
  prompt: string;
  answer: string;
};

type Random = () => number;

function toTask(phrase: TrainingPhrase, id: string, prompt: string, answer: string): Task {
  const { construction, constructionId } = phrase;
  return { id, constructionId, pattern: construction.pattern, patternPl: construction.pl, prompt, answer };
}

function primaryTask(phrase: TrainingPhrase, exercise: Exercise): Task {
  const source =
    exercise === 'transfer'
      ? { prompt: phrase.transferExercise.task, answer: phrase.transferExercise.sampleAnswer }
      : { prompt: phrase.quickReaction.question, answer: phrase.quickReaction.sampleAnswer };
  return toTask(phrase, `${phrase.publicId}-${exercise}`, source.prompt, source.answer);
}

/** Dodatkowe zdania transferowe — tylko te, które naprawdę używają konstrukcji. */
function sentenceTasks(phrase: TrainingPhrase): Task[] {
  return phrase.transferExamples
    .filter((example) =>
      splitByMarkers(example.en, phrase.construction.markers).some((segment) => segment.marked)
    )
    .map((example, index) =>
      toTask(phrase, `${phrase.publicId}-s${index}`, `Powiedz po angielsku: ${example.pl}`, example.en)
    );
}

/** Wszystkie różne zadania dla jednej konstrukcji; nic nie jest powielane. */
export function tasksFor(
  phrases: readonly TrainingPhrase[],
  exercise: Exercise,
  constructionId: string
): Task[] {
  const own = phrases.filter((phrase) => phrase.constructionId === constructionId);
  const primary = own.map((phrase) => primaryTask(phrase, exercise));
  return exercise === 'transfer' ? [...primary, ...own.flatMap(sentenceTasks)] : primary;
}

export function buildTasks(
  phrases: readonly TrainingPhrase[],
  exercise: Exercise,
  choice: string,
  random: Random = Math.random
): Task[] {
  if (choice === MIXED) {
    return selectPhrases(phrases, SESSION_SIZE, random).map((phrase) => primaryTask(phrase, exercise));
  }
  const all = tasksFor(phrases, exercise, choice);
  // Zadania główne idą przed dodatkowymi zdaniami.
  return all.slice(0, SESSION_SIZE);
}
