import { Check, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { upsertUserProgress } from '@/actions/user-progress';
import { Panel, Screen } from '@/components/screen';
import { Button } from '@/components/ui/button';
import { getCourses, getUnits, getUserProgress } from '@/db/queries';

/** Lekcje sprzed przebudowy: wszystkie otwarte, bez serc i punktów. */
export default async function LegacyLessonsPage() {
  const userProgress = await getUserProgress();

  if (!userProgress?.activeCourseId) {
    const courses = await getCourses();
    const englishCourse = courses.find((course) => course.slug === 'angielski-pl-en');

    return (
      <Screen title="Dotychczasowe lekcje" backHref="/learn">
        {englishCourse ? (
          <form
            action={async () => {
              'use server';
              await upsertUserProgress(englishCourse.id);
            }}
          >
            <Button size="lg" className="w-full rounded-2xl">
              Rozpocznij kurs
            </Button>
          </form>
        ) : (
          <Panel>Brak kursu w bazie.</Panel>
        )}
      </Screen>
    );
  }

  const units = await getUnits();

  return (
    <Screen
      title="Dotychczasowe lekcje"
      subtitle="Materiał sprzed przebudowy. Wszystkie lekcje są otwarte."
      backHref="/learn"
    >
      {units.map((unit) => (
        <section key={unit.id} className="flex flex-col gap-3">
          <h2 className="text-xl font-bold">{unit.title}</h2>
          <ul className="flex flex-col gap-3">
            {unit.lessons.map((lesson) => (
              <li key={lesson.id}>
                <Link
                  href={lesson.type === 'intro' ? `/intro/${lesson.id}` : `/lesson/${lesson.id}`}
                  className="flex min-h-16 items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4"
                >
                  <span className="text-lg font-semibold">{lesson.title}</span>
                  {lesson.isCompleted ? (
                    <Check className="size-5 text-primary" aria-label="ukończona" />
                  ) : (
                    <ChevronRight className="size-5 text-muted-foreground" aria-hidden />
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </Screen>
  );
}
