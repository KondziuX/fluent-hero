"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Trophy, Clock, MessageSquare, CheckCircle2, Lightbulb, SkipForward } from "lucide-react";

interface DialogSummaryProps {
  totalDialogs: number;
  completedDialogs: number;
  correctAnswers: number;
  hintsUsed: number;
  skippedCount: number;
  durationSeconds: number;
  isPending: boolean;
}

export const DialogSummary = ({
  totalDialogs,
  completedDialogs,
  correctAnswers,
  hintsUsed,
  skippedCount,
  durationSeconds,
  isPending,
}: DialogSummaryProps) => {
  const router = useRouter();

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
          <h1 className="text-3xl font-bold mb-2">Boss fight ukończony!</h1>
          <p className="text-muted-foreground text-lg">Świetna robota! Oto Twoje wyniki.</p>
        </div>
      </div>

      {/* --- STATS CARDS --- */}
      <div className="max-w-lg mx-auto w-full px-6 -mt-8 space-y-4">

        {/* Completed dialogs */}
        <div className="bg-card rounded-2xl shadow-[0_8px_24px_rgba(15,23,42,0.08)] border border-border p-5 flex items-center gap-4">
          <div className="bg-primary/15 p-3 rounded-full">
            <MessageSquare className="h-6 w-6 text-primary" />
          </div>
          <div>
            <p className="label-text text-muted-foreground">Ukończone dialogi</p>
            <p className="text-2xl font-bold text-primary">
              {completedDialogs} / {totalDialogs}
            </p>
          </div>
        </div>

        {/* Correct answers */}
        <div className="bg-card rounded-2xl shadow-[0_8px_24px_rgba(15,23,42,0.08)] border border-border p-5 flex items-center gap-4">
          <div className="bg-primary/15 p-3 rounded-full">
            <CheckCircle2 className="h-6 w-6 text-primary" />
          </div>
          <div>
            <p className="label-text text-muted-foreground">Poprawne odpowiedzi</p>
            <p className="text-2xl font-bold text-primary">{correctAnswers}</p>
          </div>
        </div>

        {/* Hints used */}
        <div className="bg-card rounded-2xl shadow-[0_8px_24px_rgba(15,23,42,0.08)] border border-border p-5 flex items-center gap-4">
          <div className="bg-warning/15 p-3 rounded-full">
            <Lightbulb className="h-6 w-6 text-warning" />
          </div>
          <div>
            <p className="label-text text-muted-foreground">Użyte podpowiedzi</p>
            <p className="text-2xl font-bold text-warning">{hintsUsed}</p>
          </div>
        </div>

        {/* Skipped */}
        <div className="bg-card rounded-2xl shadow-[0_8px_24px_rgba(15,23,42,0.08)] border border-border p-5 flex items-center gap-4">
          <div className="bg-primary/15 p-3 rounded-full">
            <SkipForward className="h-6 w-6 text-primary" />
          </div>
          <div>
            <p className="label-text text-muted-foreground">Pominięte</p>
            <p className="text-2xl font-bold text-primary">{skippedCount}</p>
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
