import { Badge, type BadgeTone } from '@/components/Badge';
import { useT } from '@/i18n';
import type { RequestStatus } from '@/types/requests';

const TONE: Record<RequestStatus, BadgeTone> = {
  received: 'teal',
  in_progress: 'gold',
  done: 'open',
};

export function RequestStatusBadge({ status, size = 'md' }: { status: RequestStatus; size?: 'sm' | 'md' }) {
  const t = useT();
  return <Badge label={t(`requests.status.${status}`)} tone={TONE[status]} dot size={size} />;
}
