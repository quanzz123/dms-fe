import { Link } from '@tanstack/react-router';
import type { Column, ColumnDef } from '@tanstack/react-table';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { type RowAction, RowActionsMenu } from '@/components/row-actions-menu';
import { DataTableColumnHeader } from '@/components/ui/table/data-table-column-header';
import { DELEGATION_STATUS } from '@/constants';
import { cn } from '@/lib/utils';
import type { Delegation, DelegationScope } from '../../api/types';
import { DelegationStatusBadge } from '../delegation-status-badge';
import { formatDate, formatDateTime, toDateParam } from '@/shared/utils';

const EMPTY = <span className='text-muted-foreground'>—</span>;

interface DelegationColumnsOptions {
  onEdit?: (delegation: Delegation) => void;
  onCancel?: (delegation: Delegation) => void;
  onEndEarly?: (delegation: Delegation) => void;
  // Ẩn cột "Sale nghỉ" khi bảng đã lọc theo một người (tab Giao thay trong hồ sơ)
  hideAbsentUser?: boolean;
}

// Thao tác trong menu ba chấm theo trạng thái:
// - Sắp tới: Cập nhật, Huỷ (làm mờ khi BE không cho phép `canEdit` / `canCancel`)
// - Đang diễn ra: Cập nhật (làm mờ khi BE không cho phép; form chỉ cho sửa Đến ngày và Ghi chú), Kết thúc sớm (luôn bấm được; cảnh báo khi BE không cho phép hoặc Đến ngày là hôm nay)
// - Đã kết thúc, Đã huỷ: không có nút
function getRowActions(
  delegation: Delegation,
  { onEdit, onCancel, onEndEarly }: DelegationColumnsOptions
) {
  const actions: RowAction[] = [];

  if (delegation.status === DELEGATION_STATUS.UPCOMING) {
    if (onEdit) {
      actions.push({
        label: 'Cập nhật',
        icon: Icons.edit,
        disabled: !delegation.canEdit,
        onSelect: () => onEdit(delegation)
      });
    }
    if (onCancel) {
      actions.push({
        label: 'Huỷ',
        icon: Icons.xCircle,
        destructive: true,
        disabled: !delegation.canCancel,
        onSelect: () => onCancel(delegation)
      });
    }
  } else if (delegation.status === DELEGATION_STATUS.ACTIVE) {
    const endsToday = delegation.toDate === toDateParam(new Date());
    if (onEdit) {
      actions.push({
        label: 'Cập nhật',
        icon: Icons.edit,
        disabled: !delegation.canEdit,
        onSelect: () => onEdit(delegation)
      });
    }
    if (onEndEarly) {
      actions.push({
        label: 'Kết thúc sớm',
        icon: Icons.xCircle,
        destructive: true,
        // Không làm mờ mục: vẫn cho bấm nhưng hiện cảnh báo thay vì mở hộp thoại xác nhận
        onSelect: () => {
          if (endsToday) {
            toast.warning('Lượt giao thay kết thúc hôm nay nên không thể kết thúc sớm');
          } else if (!delegation.canEndEarly) {
            toast.warning('Lượt giao thay này hiện không thể kết thúc sớm');
          } else {
            onEndEarly(delegation);
          }
        }
      });
    }
  }

  return actions;
}

function formatScope(scope: DelegationScope | null | undefined) {
  const customerCount = scope?.customerCount ?? null;
  const routeCount = scope?.routeCount ?? null;
  if (customerCount === null && routeCount === null) return EMPTY;
  return `${customerCount ?? '—'} khách hàng · ${routeCount ?? '—'} tuyến`;
}

export function getDelegationColumns(
  options: DelegationColumnsOptions = {}
): ColumnDef<Delegation>[] {
  const columns: ColumnDef<Delegation>[] = [
    {
      id: 'absentUser',
      meta: { pinned: 'left' },
      accessorKey: 'absentUser',
      enableSorting: false,
      header: ({ column }: { column: Column<Delegation, unknown> }) => (
        <DataTableColumnHeader column={column} title='Sale nghỉ' />
      ),
      cell: ({ row }) => (
        <div
          className={cn(
            'flex flex-col justify-center',
            'min-w-[160px] font-medium text-foreground'
          )}
        >
          <Link
            to='/employees/sales'
            search={{
              keyword: row.original.absentUser.fullName,
              expanded: row.original.absentUser.id
            }}
            className='hover:text-primary hover:underline'
          >
            {row.original.absentUser.fullName}
          </Link>
        </div>
      )
    },
    {
      id: 'substituteUser',
      accessorKey: 'substituteUser',
      enableSorting: false,
      header: ({ column }: { column: Column<Delegation, unknown> }) => (
        <DataTableColumnHeader column={column} title='Sale thay' />
      ),
      cell: ({ row }) => (
        <div
          className={cn(
            'flex flex-col justify-center',
            'min-w-[160px] font-medium text-foreground'
          )}
        >
          {row.original.substituteUser.fullName}
        </div>
      )
    },
    {
      id: 'dateRange',
      // Sắp xếp do server làm (xem toDelegationOrderBy); accessorFn chỉ để cột bật được sắp xếp
      accessorFn: (delegation) => delegation.fromDate,
      header: ({ column }: { column: Column<Delegation, unknown> }) => (
        <DataTableColumnHeader column={column} title='Thời gian' />
      ),
      cell: ({ row }) => (
        <div
          className={cn(
            'flex flex-col justify-center',
            'min-w-[180px] font-normal whitespace-nowrap text-foreground tabular-nums'
          )}
        >
          {formatDate(row.original.fromDate)} - {formatDate(row.original.toDate)}
        </div>
      )
    },
    {
      id: 'scope',
      enableSorting: false,
      header: ({ column }: { column: Column<Delegation, unknown> }) => (
        <DataTableColumnHeader column={column} title='Phạm vi' />
      ),
      cell: ({ row }) => (
        <div
          className={cn(
            'flex flex-col justify-center',
            'min-w-[120px] whitespace-nowrap tabular-nums'
          )}
        >
          {formatScope(row.original.scope)}
        </div>
      )
    },
    {
      id: 'status',
      accessorKey: 'status',
      enableSorting: false,
      header: ({ column }: { column: Column<Delegation, unknown> }) => (
        <DataTableColumnHeader column={column} title='Trạng thái' />
      ),
      cell: ({ row }) => (
        <div className={cn('flex flex-col justify-center', 'min-w-[140px]')}>
          <DelegationStatusBadge status={row.original.status} />
        </div>
      )
    },
    {
      id: 'createdBy',
      enableSorting: false,
      header: ({ column }: { column: Column<Delegation, unknown> }) => (
        <DataTableColumnHeader column={column} title='Người tạo' />
      ),
      cell: ({ row }) => (
        <div className={cn('flex flex-col justify-center', 'min-w-[140px]')}>
          {row.original.createdBy?.fullName ?? EMPTY}
        </div>
      )
    },
    {
      id: 'createdAt',
      enableSorting: false,
      header: ({ column }: { column: Column<Delegation, unknown> }) => (
        <DataTableColumnHeader column={column} title='Ngày tạo' />
      ),
      cell: ({ row }) => (
        <div
          className={cn(
            'flex flex-col justify-center',
            'min-w-[120px] font-normal whitespace-nowrap text-foreground tabular-nums'
          )}
        >
          {formatDateTime(row.original.createdAt)}
        </div>
      )
    },
    {
      id: 'actions',
      enableSorting: false,
      header: ({ column }: { column: Column<Delegation, unknown> }) => (
        <DataTableColumnHeader column={column} title='Thao tác' className='text-center' />
      ),
      cell: ({ row }) => (
        <div className='flex justify-center'>
          <RowActionsMenu
            actions={getRowActions(row.original, options)}
            label={`Thao tác với lượt giao thay của ${row.original.absentUser.fullName ?? 'sale'}`}
          />
        </div>
      )
    }
  ];

  return options.hideAbsentUser ? columns.filter((column) => column.id !== 'absentUser') : columns;
}
