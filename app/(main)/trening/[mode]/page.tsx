import { notFound } from 'next/navigation';
import { Panel, Screen, SoonBadge } from '@/components/screen';
import { findTrainingMode } from '@/lib/training-modes';

export default async function TrainingModePage({
  params,
}: {
  params: Promise<{ mode: string }>;
}) {
  const mode = findTrainingMode((await params).mode);
  if (!mode) notFound();

  return (
    <Screen title={mode.title} subtitle={mode.description} backHref="/learn">
      <Panel>
        <SoonBadge />
        <p className="mt-3">
          Ten tryb nie jest jeszcze dostępny. Powstanie w Etapie {mode.stage}.
        </p>
      </Panel>
    </Screen>
  );
}
