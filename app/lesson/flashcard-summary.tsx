"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Trophy, Clock, CheckCircle2, BookOpen, AlertTriangle } from "lucide-react";

interface FlashcardSummaryProps {
  totalCards: number;
  knownCount: number;
  learningCount: number;
  hardCount: number;
  durationSeconds: number;
  isPending: boolean;
}

export const FlashcardSummary = ({
  totalCards,
  knownCount,
  learningCount,
  hardCount,
  durationSeconds,
  isPending,
}: FlashcardSummaryProps) => {
  const router = useRouter();

  const trainedCount = totalCards;
  const knownPercent = trainedCount > 0 ? Math.round((knownCount / trainedCount) * 100) : 0;
  const learningPercent = trainedCount > 0 ? Math.round((learningCount / trainedCount) * 100) : 0;
  const hardPercent = trainedCount > 0 ? Math.round((hardCount / trainedCount) * 100) : 0;

  const minutes = Math.floor(durationSeconds / 60);
  const seconds = durationSeconds % 60;
  const formattedTime = `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* --- HEADER --- */}
      <div className="bg-card text-foreground px-6 pt-12 pb-16 rounded-b-[2rem] shadow-[0_8px_24px_rgba(15,23,42,0.08)]">
        <div className="max-w-lg mx-auto text-center">
          <div className="bg-secondary w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <Trophy className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-3xl font-bold mb-2">Lekcja ukończona!</h1>
          <p className="text-muted-foreground text-lg">Świetna robota! Oto Twoje wyniki.</p>
        </div>
      </div>

      {/* --- STATS CARDS --- */}
      <div className="max-w-lg mx-auto w-full px-6 -mt-8 space-y-4">

        {/* Trained cards */}
        <div className="bg-card rounded-2xl shadow-[0_8px_24px_rgba(15,23,42,0.08)] border border-border p-5 flex items-center gap-4">
          <div className="bg-primary/15 p-3 rounded-full">
            <CheckCircle2 className="h-6 w-6 text-primary" />
          </div>
          <div>
            <p className="label-text text-muted-foreground">Przetrenowane fiszki</p>
            <p className="text-2xl font-bold text-primary">
              {trainedCount} / {totalCards}
            </p>
          </div>
        </div>

        {/* Known cards */}
        <div className="bg-card rounded-2xl shadow-[0_8px_24px_rgba(15,23,42,0.08)] border border-border p-5 flex items-center gap-4">
          <div className="bg-primary/15 p-3 rounded-full">
            <Trophy className="h-6 w-6 text-primary" />
          </div>
          <div>
            <p className="label-text text-muted-foreground">Opanowane</p>
            <p className="text-2xl font-bold text-primary">
              {knownCount} ({knownPercent}%)
            </p>
          </div>
        </div>

        {/* Learning cards */}
        <div className="bg-card rounded-2xl shadow-[0_8px_24px_rgba(15,23,42,0.08)] border border-border p-5 flex items-center gap-4">
          <div className="bg-warning/15 p-3 rounded-full">
            <BookOpen className="h-6 w-6 text-warning" />
          </div>
          <div>
            <p className="label-text text-muted-foreground">Do nauki</p>
            <p className="text-2xl font-bold text-warning">
              {learningCount} ({learningPercent}%)
            </p>
          </div>
        </div>

        {/* Hard cards */}
        <div className="bg-card rounded-2xl shadow-[0_8px_24px_rgba(15,23,42,0.08)] border border-border p-5 flex items-center gap-4">
          <div className="bg-destructive/15 p-3 rounded-full">
            <AlertTriangle className="h-6 w-6 text-destructive" />
          </div>
          <div>
            <p className="label-text text-muted-foreground">Trudne</p>
            <p className="text-2xl font-bold text-destructive">
              {hardCount} ({hardPercent}%)
            </p>
          </div>
        </div>

        {/* Duration */}
        <div className="bg-card rounded-2xl shadow-[0_8px_24px_rgba(15,23,42,0.08)] border border-border p-5 flex items-center gap-4">
          <div className="bg-secondary p-3 rounded-full">
            <Clock className="h-6 w-6 text-muted-foreground" />
          </div>
          <div>
            <p className="label-text text-muted-foreground">Czas trwania</p>
            <p className="text-2xl font-bold text-muted-foreground">{formattedTime}</p>
          </div>
        </div>
      </div>

      {/* --- CONTINUE BUTTON --- */}
      <div className="max-w-lg mx-auto w-full px-6 mt-8 mb-12">
        <Button
          size="lg"
          className="w-full bg-primary text-primary-foreground font-bold py-6 text-lg rounded-full"
          onClick={() => router.push("/lekcje")}
          disabled={isPending}
        >
          {isPending ? "Zapisywanie..." : "Kontynuuj"}
        </Button>
      </div>
    </div>
  );
};
