import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { MyPhrasesScreen } from '@/features/my-phrases/my-phrases-screen';
import { listTrainingPhrases } from '@/features/phrases/repo';

export default async function MyPhrasesPage() {
  const { userId } = await auth();
  if (!userId) redirect('/');
  // Wbudowane zdania służą tylko do wykrywania duplikatów.
  const builtIn = (await listTrainingPhrases()).map(({ pl, en }) => ({ pl, en }));

  return <MyPhrasesScreen key={userId} userId={userId} builtIn={builtIn} />;
}
