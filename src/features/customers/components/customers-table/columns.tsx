import type { Column, ColumnDef } from '@tanstack/react-table';
import { DataTableColumnHeader } from '@/components/ui/table/data-table-column-header';
import { cn } from '@/lib/utils';
import type { Customer } from '../../api/types';
import { formatDebtAmount } from '../../utils';

export function getCustomerColumns(): ColumnDef<Customer>[] {
  return [
    {
      id: 'name',
      meta: { pinned: 'left' },
      accessorKey: 'fullName',
      header: ({ column }: { column: Column<Customer, unknown> }) => (
        <DataTableColumnHeader column={column} title='Tên khách hàng' />
      ),
      cell: ({ row }) => (
        <div
          className={cn('flex flex-col justify-center', 'w-[280px] min-w-[220px] max-w-[280px]')}
        >
          <span className='truncate font-medium text-foreground'>{row.original.fullName}</span>
          <span
            className='truncate text-muted-foreground text-sm'
            title={[row.original.code, row.original.address].filter(Boolean).join(' · ')}
          >
            {[row.original.code, row.original.address].filter(Boolean).join(' · ')}
          </span>
        </div>
      )
    },
    {
      id: 'ward',
      accessorKey: 'ward',
      header: ({ column }: { column: Column<Customer, unknown> }) => (
        <DataTableColumnHeader column={column} title='Khu vực' />
      ),
      cell: ({ row }) => (
        <div className={cn('flex flex-col justify-center', 'min-w-[130px]')}>
          <span className='font-normal text-foreground'>
            {[row.original.ward, row.original.district, row.original.province]
              .filter(Boolean).join(', ') || '—'}
          </span>
        </div>
      )
    },
    {
      id: 'saleName',
      accessorFn: (customer) => customer.responsibleSale?.fullName,
      header: ({ column }: { column: Column<Customer, unknown> }) => (
        <DataTableColumnHeader column={column} title='Sale phụ trách' />
      ),
      cell: ({ row }) => (
        <div className={cn('flex flex-col justify-center', 'min-w-[160px]')}>
          <span className='font-normal text-foreground'>
            {row.original.responsibleSale?.fullName ?? 'chưa có'}
          </span>
        </div>
      )
    },
    {
      id: 'classification',
      header: ({ column }: { column: Column<Customer, unknown> }) => (
        <DataTableColumnHeader column={column} title='Nhóm cam kết' />
      ),
      enableSorting: false,
      cell: ({ row }) => {
        const { committedRevenueGroups } = row.original;
        return (
          <div className={cn('flex flex-col justify-center', 'min-w-[200px]')}>
            {committedRevenueGroups?.length ? (
              committedRevenueGroups.map((group) => (
                <span key={group.posGroupId} className='font-normal text-foreground'>
                  {group.name}
                </span>
              ))
            ) : (
              <span className='text-muted-foreground text-sm'>—</span>
            )}
          </div>
        );
      }
    },
    {
      id: 'debt',
      accessorFn: (customer) => customer.debt,
      header: ({ column }: { column: Column<Customer, unknown> }) => (
        <DataTableColumnHeader column={column} title='Nợ hiện tại' />
      ),
      cell: ({ row }) => (
        <div className={cn('flex flex-col justify-center', 'min-w-[120px]')}>
          <span className='font-normal text-foreground'>{formatDebtAmount(row.original.debt)}</span>
        </div>
      )
    },
    {
      id: 'debtLimit',
      accessorFn: (customer) => customer.debtLimit,
      header: ({ column }: { column: Column<Customer, unknown> }) => (
        <DataTableColumnHeader column={column} title='Hạn mức công nợ' />
      ),
      cell: ({ row }) => (
        <div className={cn('flex flex-col justify-center', 'min-w-[120px]')}>
          <span className='font-normal text-foreground'>
            {formatDebtAmount(row.original.debtLimit)}
          </span>
        </div>
      )
    }
  ];
}
