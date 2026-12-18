import { STATUS_TONE, StatusBadge, type StatusTone } from '@/components/status-badge';
import { RETURN_KIND, type ReturnKind } from '@/constants';
import { RETURN_KIND_LABEL } from '../constants';

const KIND_TONE: Record<ReturnKind, StatusTone> = {
  [RETURN_KIND.RETURN]: STATUS_TONE.WARNING,
  [RETURN_KIND.WARRANTY]: STATUS_TONE.INFO
};

export function ReturnKindBadge({ kind, className }: { kind: ReturnKind; className?: string }) {
  return (
    <StatusBadge tone={KIND_TONE[kind]} className={className}>
      {RETURN_KIND_LABEL[kind]}
    </StatusBadge>
  );
}
