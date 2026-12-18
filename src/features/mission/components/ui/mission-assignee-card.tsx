import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import type { MissionUser } from '../../api/types';
import { MISSION_USER_ROLE_LABEL } from '../../constants';

// Hai chữ cái đầu của hai từ cuối trong tên, ví dụ: 'Lê Hoàng Nam' -> 'HN'
function getInitials(name: string): string {
  const words = name.trim().split(/\s+/);
  return (words.length > 1 ? words.slice(-2) : words)
    .map((word) => word[0])
    .join('')
    .toUpperCase();
}

interface MissionAssigneeCardProps {
  user: MissionUser;
}

// Thẻ người nhận chỉ đọc, dùng cho nhiệm vụ một người một việc (không đổi được người nhận)
export function MissionAssigneeCard({ user }: MissionAssigneeCardProps) {
  return (
    <div className='bg-muted/30 flex items-center gap-3 rounded-lg border p-3'>
      <Avatar className='size-10'>
        <AvatarFallback className='text-sm font-semibold'>
          {getInitials(user.fullName)}
        </AvatarFallback>
      </Avatar>
      <div className='min-w-0 flex-1'>
        <p className='text-foreground truncate text-sm font-medium'>{user.fullName}</p>
        <p className='text-muted-foreground text-xs'>{MISSION_USER_ROLE_LABEL[user.role]}</p>
      </div>
      <span className='bg-muted text-muted-foreground shrink-0 rounded-md px-2 py-1 text-xs'>
        Không đổi được
      </span>
    </div>
  );
}
