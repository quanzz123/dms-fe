import { STATUS_TONE, StatusBadge } from '@/components/status-badge';
import { cn } from '@/lib/utils';
import type { MissionUser } from '../../api/types';

interface MissionSelectedAssigneesProps {
  // Id người đang được chọn
  value: number[];
  users: MissionUser[];
  className?: string;
}

// Tên những người đã chọn, mỗi người một badge. Chưa chọn ai thì không vẽ gì
export function MissionSelectedAssignees({
  value,
  users,
  className
}: MissionSelectedAssigneesProps) {
  const selected = users.filter((user) => value.includes(user.id));
  if (selected.length === 0) return null;

  return (
    <div className={cn('flex max-h-28 flex-wrap gap-1.5 overflow-y-auto', className)}>
      {selected.map((user) => (
        <StatusBadge key={user.id} tone={STATUS_TONE.INFO} className='max-w-full font-normal'>
          <span className='truncate'>{user.fullName}</span>
        </StatusBadge>
      ))}
    </div>
  );
}
