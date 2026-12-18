import type { CurrentUser, User } from './api/types';

type UserNameSource = Pick<User, 'familyName' | 'firstName'> | Pick<CurrentUser, 'fullName'>;

function getNameParts(user: UserNameSource) {
  if ('fullName' in user) return user.fullName.trim().split(/\s+/).filter(Boolean);
  return [user.familyName, user.firstName].filter(Boolean);
}

export function getUserName(user: UserNameSource) {
  if ('fullName' in user) return user.fullName.trim() || 'Chưa cập nhật';
  return getNameParts(user).join(' ').trim() || 'Chưa cập nhật';
}

export function getUserInitials(user: UserNameSource) {
  const parts = getNameParts(user);
  const picked =
    'fullName' in user && parts.length > 2 ? [parts[0], parts[parts.length - 1]] : parts;
  return (
    picked
      .map((part) => part.charAt(0))
      .join('')
      .toUpperCase() || 'ND'
  );
}
