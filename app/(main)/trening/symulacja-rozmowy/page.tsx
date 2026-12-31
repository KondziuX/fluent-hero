import { ConversationTrainer } from '@/features/conversation/conversation-trainer';
import { listScenarios } from '@/features/conversation/repo';

export default async function ConversationPage() {
  return <ConversationTrainer scenarios={await listScenarios()} />;
}
