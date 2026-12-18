import { Icons } from '@/components/icons';
import { StatusBadge } from '@/components/status-badge';
import { Badge } from '@/components/ui/badge';
import {
  ANNOUNCEMENT_AUDIENCE,
  ANNOUNCEMENT_STATUS_LABEL,
  ANNOUNCEMENT_STATUS_TONE,
  AUDIENCE_LABEL,
  PUSH_STATUS_LABEL,
  PUSH_STATUS_TONE,
  type AnnouncementAudience,
  type AnnouncementStatus,
  type PushStatus
} from '../constants';

export function AnnouncementStatusBadge({ status }: { status: AnnouncementStatus }) {
  return (
    <StatusBadge tone={ANNOUNCEMENT_STATUS_TONE[status]}>
      {ANNOUNCEMENT_STATUS_LABEL[status]}
    </StatusBadge>
  );
}

export function PushStatusBadge({ status }: { status: PushStatus }) {
  return <StatusBadge tone={PUSH_STATUS_TONE[status]}>{PUSH_STATUS_LABEL[status]}</StatusBadge>;
}

const AUDIENCE_ICON = {
  [ANNOUNCEMENT_AUDIENCE.ALL]: Icons.teams,
  [ANNOUNCEMENT_AUDIENCE.SALE]: Icons.routeSale,
  [ANNOUNCEMENT_AUDIENCE.DRIVER]: Icons.truck,
  [ANNOUNCEMENT_AUDIENCE.USERS]: Icons.user
} as const;

export function AudienceIcon({
  audience,
  className
}: {
  audience: AnnouncementAudience;
  className?: string;
}) {
  const Icon = AUDIENCE_ICON[audience];
  return <Icon className={className} aria-hidden='true' />;
}

// Đối tượng nhận: chọn người thì ghi số người đã chọn khi biết
export function AudienceBadge({
  audience,
  userCount
}: {
  audience: AnnouncementAudience;
  userCount?: number;
}) {
  const label =
    audience !== ANNOUNCEMENT_AUDIENCE.USERS
      ? AUDIENCE_LABEL[audience]
      : userCount !== undefined
        ? `${userCount} người được chọn`
        : 'Người được chọn';
  return (
    <Badge
      variant='outline'
      className='bg-card gap-1.5 rounded-full px-2.5 py-1 text-sm font-normal'
    >
      <AudienceIcon audience={audience} className='text-muted-foreground size-3.5' />
      {label}
    </Badge>
  );
}
