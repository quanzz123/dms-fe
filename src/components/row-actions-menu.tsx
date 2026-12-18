import { Fragment, type ComponentType } from 'react';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';

export interface RowAction {
  label: string;
  icon?: ComponentType<{ className?: string }>;
  // Thao tác xoá / huỷ / khoá: chữ đỏ, tách khỏi nhóm trên bằng đường kẻ
  destructive?: boolean;
  disabled?: boolean;
  onSelect: () => void;
}

// Cột Thao tác của bảng: một nút ba chấm có viền, canh giữa, bấm mở menu các thao tác của dòng.
// Không có thao tác nào thì để trống (không vẽ "—" để khỏi lẫn với nút). Bấm nút / menu không mở panel của dòng.
// Tiêu đề cột cũng canh giữa cho thẳng hàng với nút.
export function RowActionsMenu({ actions, label }: { actions: RowAction[]; label: string }) {
  if (actions.length === 0) return null;

  const firstDestructive = actions.findIndex((action) => action.destructive);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type='button'
          variant='outline'
          size='icon'
          className='size-8'
          aria-label={label}
          onClick={(event) => event.stopPropagation()}
        >
          <Icons.moreHorizontal className='size-4' aria-hidden='true' />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' onClick={(event) => event.stopPropagation()}>
        {actions.map((action, index) => {
          const Icon = action.icon;
          return (
            <Fragment key={action.label}>
              {index > 0 && index === firstDestructive && <DropdownMenuSeparator />}
              <DropdownMenuItem
                variant={action.destructive ? 'destructive' : 'default'}
                disabled={action.disabled}
                onSelect={action.onSelect}
              >
                {Icon && <Icon aria-hidden='true' />}
                {action.label}
              </DropdownMenuItem>
            </Fragment>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
