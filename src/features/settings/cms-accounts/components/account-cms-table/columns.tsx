import type { Column, ColumnDef } from '@tanstack/react-table';
import { format, parseISO } from 'date-fns';
import { Icons } from '@/components/icons';
import { STATUS_TONE, StatusBadge } from '@/components/status-badge';
import { type RowAction, RowActionsMenu } from '@/components/row-actions-menu';
import { DataTableColumnHeader } from '@/components/ui/table/data-table-column-header';
import { cn } from '@/lib/utils';
import type { Account } from '../../api/types';
import { getPrimaryAccountLabel } from '../../utils';
import { AccountStatusBadge } from '../account-status-badge';

const SUBTITLE_CLASS = 'text-muted-foreground text-sm';

function renderHeader(title: string, className?: string) {
  return function Header({ column }: { column: Column<Account, unknown> }) {
    return <DataTableColumnHeader column={column} title={title} className={cn(className)} />;
  };
}

interface AccountColumnsOptions {
  currentUserEmail?: string;
  onEdit?: (account: Account) => void;
  onToggleStatus?: (account: Account) => void;
  onDelete?: (account: Account) => void;
}

export function getAccountColumns({
  currentUserEmail,
  onEdit,
  onToggleStatus,
  onDelete
}: AccountColumnsOptions = {}): ColumnDef<Account>[] {
  return [
    {
      id: 'fullName',
      meta: { pinned: 'left' },
      accessorKey: 'fullName',
      enableSorting: false,
      header: renderHeader('Người dùng'),
      cell: ({ row }) => {
        const primaryLabel = getPrimaryAccountLabel(row.original);
        return (
          <div className={cn('flex flex-col justify-center', 'min-w-[200px] gap-0.5')}>
            <div className='flex items-center gap-2'>
              <span className='font-medium text-foreground'>{row.original.fullName}</span>
              {primaryLabel && <StatusBadge tone={STATUS_TONE.INFO}>{primaryLabel}</StatusBadge>}
            </div>
            <span className={SUBTITLE_CLASS}>{row.original.email}</span>
          </div>
        );
      }
    },
    {
      id: 'lastLoginAt',
      accessorKey: 'lastLoginAt',
      enableSorting: false,
      header: renderHeader('Đăng nhập gần nhất'),
      cell: ({ row }) => {
        const { lastLoginAt } = row.original;
        return (
          <div className={cn('flex flex-col justify-center', 'min-w-[170px] font-normal')}>
            {lastLoginAt ? (
              <span className='text-foreground'>
                {format(parseISO(lastLoginAt), 'dd/MM/yyyy HH:mm')}
              </span>
            ) : (
              <span className='text-muted-foreground'>Chưa đăng nhập</span>
            )}
          </div>
        );
      }
    },
    {
      id: 'status',
      accessorKey: 'status',
      enableSorting: false,
      header: renderHeader('Trạng thái'),
      cell: ({ row }) => (
        <div className={cn('flex flex-col justify-center', 'min-w-[140px]')}>
          <AccountStatusBadge status={row.original.status} />
        </div>
      )
    },
    {
      id: 'actions',
      enableSorting: false,
      header: renderHeader('Thao tác', 'text-center'),
      cell: ({ row }) => {
        const account = row.original;
        const isInactive = account.status === 'inactive';
        const isSelf =
          !!currentUserEmail && account.email.toLowerCase() === currentUserEmail.toLowerCase();
        const actions: RowAction[] = [];
        // Không cho sửa Admin tổng, trừ khi chính là tài khoản đang đăng nhập
        if (!isInactive && (!account.isPrimary || isSelf) && onEdit) {
          actions.push({ label: 'Cập nhật', icon: Icons.edit, onSelect: () => onEdit(account) });
        }
        // Không cho khoá Admin tổng và chính tài khoản đang đăng nhập
        if ((isInactive || (!account.isPrimary && !isSelf)) && onToggleStatus) {
          actions.push({
            label: isInactive ? 'Mở khoá' : 'Khoá',
            icon: isInactive ? Icons.lockOpen : Icons.lock,
            destructive: !isInactive,
            onSelect: () => onToggleStatus(account)
          });
        }
        // Không cho xoá Admin tổng và chính tài khoản đang đăng nhập
        if (!account.isPrimary && !isSelf && onDelete) {
          actions.push({
            label: 'Xoá',
            icon: Icons.trash,
            destructive: true,
            onSelect: () => onDelete(account)
          });
        }
        return (
          <div className='flex justify-center'>
            <RowActionsMenu actions={actions} label={`Thao tác với ${account.fullName}`} />
          </div>
        );
      }
    }
  ];
}
