import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { OwnTraining } from '@/features/my-phrases/own-training';

export default async function OwnTrainingPage() {
  const { userId } = await auth();
  if (!userId) redirect('/');

  return <OwnTraining key={userId} userId={userId} />;
}
