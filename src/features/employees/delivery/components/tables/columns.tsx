import type { Column, ColumnDef } from '@tanstack/react-table';
import { DataTableColumnHeader } from '@/components/ui/table/data-table-column-header';
import { cn } from '@/lib/utils';
import type { DeliveryEmployeeStats } from '../../api/types';
import { EmployeeStatusBadge as DeliveryEmployeeStatusBadge } from '@/features/employees/shared/components/ui/employee-status-badge';
import { SuccessRateBadge } from '../success-rate-badge';

export const DELIVERY_EMPLOYEE_COLUMN_IDS = [
  'name',
  'totalReceived',
  'totalDelivered',
  'totalFailed',
  'successRate',
  'totalHolding',
  'status'
];

export function getDeliveryEmployeeColumns(): ColumnDef<DeliveryEmployeeStats>[] {
  return [
    {
      id: 'name',
      meta: { pinned: 'left' },
      enableSorting: false,
      header: ({ column }: { column: Column<DeliveryEmployeeStats, unknown> }) => (
        <DataTableColumnHeader column={column} title='Nhân viên' />
      ),
      cell: ({ row }) => (
        <div
          className={cn(
            'flex flex-col justify-center',
            'min-w-[200px] font-medium text-foreground'
          )}
        >
          <span>{row.original.driver.fullName}</span>
        </div>
      )
    },
    {
      id: 'totalReceived',
      accessorKey: 'totalReceived',
      enableSorting: false,
      header: ({ column }: { column: Column<DeliveryEmployeeStats, unknown> }) => (
        <DataTableColumnHeader column={column} title='Đã nhận' />
      ),
      cell: ({ row }) => (
        <div
          className={cn(
            'flex flex-col justify-center',
            'min-w-[140px] font-normal text-foreground'
          )}
        >
          {row.original.takenOrders ?? '—'}
        </div>
      )
    },
    {
      id: 'totalDelivered',
      accessorKey: 'totalDelivered',
      enableSorting: false,
      header: ({ column }: { column: Column<DeliveryEmployeeStats, unknown> }) => (
        <DataTableColumnHeader column={column} title='Đã giao' />
      ),
      cell: ({ row }) => (
        <div
          className={cn(
            'flex flex-col justify-center',
            'min-w-[140px] font-normal text-foreground'
          )}
        >
          {row.original.deliveredAttempts ?? '—'}
        </div>
      )
    },
    {
      id: 'totalFailed',
      accessorKey: 'totalFailed',
      enableSorting: false,
      header: ({ column }: { column: Column<DeliveryEmployeeStats, unknown> }) => (
        <DataTableColumnHeader column={column} title='Giao thất bại' />
      ),
      cell: ({ row }) => (
        <div
          className={cn(
            'flex flex-col justify-center',
            'min-w-[140px] font-normal text-foreground'
          )}
        >
          {row.original.failedAttempts ?? '—'}
        </div>
      )
    },
    {
      id: 'successRate',
      accessorKey: 'successRate',
      enableSorting: false,
      header: ({ column }: { column: Column<DeliveryEmployeeStats, unknown> }) => (
        <DataTableColumnHeader column={column} title='Tỷ lệ thành công' />
      ),
      cell: ({ row }) => (
        <div className={cn('flex flex-col justify-center', 'min-w-[140px]')}>
          <SuccessRateBadge rate={row.original.successRate} />
        </div>
      )
    },
    {
      id: 'totalHolding',
      accessorKey: 'totalHolding',
      enableSorting: false,
      header: ({ column }: { column: Column<DeliveryEmployeeStats, unknown> }) => (
        <DataTableColumnHeader column={column} title='Đang giữ' />
      ),
      cell: ({ row }) => (
        <div
          className={cn(
            'flex flex-col justify-center',
            'min-w-[140px] font-normal text-foreground'
          )}
        >
          {row.original.heldOrders ?? '—'}
        </div>
      )
    },
    {
      id: 'status',
      accessorKey: 'status',
      enableSorting: false,
      header: ({ column }: { column: Column<DeliveryEmployeeStats, unknown> }) => (
        <DataTableColumnHeader column={column} title='Trạng thái' />
      ),
      cell: ({ row }) => (
        <div className={cn('flex flex-col justify-center', 'min-w-[140px]')}>
          <DeliveryEmployeeStatusBadge status={row.original.driver.status} />
        </div>
      )
    }
  ];
}
