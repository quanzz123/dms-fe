import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import type { CurrentUser, User } from '../api/types';
import { getUserInitials, getUserName } from '../utils';

type UserAvatarData =
  | Pick<User, 'familyName' | 'firstName' | 'secureUrl'>
  | (Pick<CurrentUser, 'fullName'> & { secureUrl?: string | null });

interface UserAvatarProps {
  user: UserAvatarData;
  className?: string;
  imageClassName?: string;
  fallbackClassName?: string;
}

export function UserAvatar({
  user,
  className,
  imageClassName,
  fallbackClassName
}: UserAvatarProps) {
  return (
    <Avatar className={cn('bg-background', className, 'rounded-full')}>
      <AvatarImage
        src={user.secureUrl ?? undefined}
        alt={getUserName(user)}
        className={cn(imageClassName, 'rounded-full object-cover p-0')}
      />
      <AvatarFallback className={cn(fallbackClassName, 'rounded-full')}>
        {getUserInitials(user)}
      </AvatarFallback>
    </Avatar>
  );
}
