import type * as React from 'react';
import { Icons } from '@/components/icons';

// Icon của một mục menu: component icon, hoặc ảnh (Icons có thể là đường dẫn ảnh)
export function renderNavIcon(iconName?: keyof typeof Icons) {
  if (!iconName) return null;
  const IconComponent = Icons[iconName];
  if (!IconComponent) return null;
  if (typeof IconComponent === 'string') {
    return (
      <img
        src={IconComponent}
        alt=''
        className='size-5 shrink-0 object-contain'
        aria-hidden='true'
      />
    );
  }
  const Icon = IconComponent as React.ComponentType;
  return <Icon />;
}
