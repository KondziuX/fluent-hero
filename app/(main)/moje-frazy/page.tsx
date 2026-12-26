import { Panel, Screen, SoonBadge } from '@/components/screen';
import { Button } from '@/components/ui/button';

export default function MyPhrasesPage() {
  return (
    <Screen title="Moje frazy" subtitle="Twoje własne zdania do ćwiczenia.">
      <Panel>
        <SoonBadge />
        <p className="mt-3">
          Dodawanie, edycja, import i eksport fraz pojawią się w Etapie 10.
        </p>
      </Panel>
      <Button size="lg" className="rounded-2xl" disabled>
        Dodaj frazę
      </Button>
    </Screen>
  );
}
