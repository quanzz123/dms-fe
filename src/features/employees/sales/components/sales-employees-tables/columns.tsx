import { Fragment } from 'react';
import type { Column, ColumnDef } from '@tanstack/react-table';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { StatusBadge, STATUS_TONE } from '@/components/status-badge';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { DataTableColumnHeader } from '@/components/ui/table/data-table-column-header';
import { cn } from '@/lib/utils';
import type { SalesEmployeeKpi } from '../../api/types';
import { EmployeeStatusBadge } from '@/features/employees/shared/components/ui/employee-status-badge';
import { HAS_PASSWORD_LABEL } from '@/features/employees/shared/constants';
import { KpiAchievementBadge } from '../kpi-achievement-badge';
import { formatVnd } from '@/shared/utils';

const SUBTITLE_CLASS = 'text-muted-foreground text-sm';

export const SALES_EMPLOYEE_COLUMN_IDS = [
  'name',
  'targetKpi',
  'netRevenue',
  'kpiAchievementRate',
  'stopCount',
  'achievedNewCustomer',
  'rateCount',
  'status'
];

function EmployeeSubTitle({ employee }: { employee: SalesEmployeeKpi }) {
  // Tạm ẩn mã nhân viên cho đến khi backend trả về mã thật
  const parts = [employee.sale.email].filter(Boolean);

  return (
    <span className={cn('flex items-center gap-1.5', SUBTITLE_CLASS)}>
      {parts.map((part, index) => (
        <Fragment key={index}>
          {index > 0 && (
            <span className='size-1 shrink-0 rounded-full bg-current' aria-hidden='true' />
          )}
          <span>{part}</span>
        </Fragment>
      ))}
    </span>
  );
}

interface SalesEmployeeColumnsOptions {
  // Đặt mục tiêu cho riêng nhân viên của dòng
  onSetTarget: (employee: SalesEmployeeKpi) => void;
}

export function getSalesEmployeeColumns({
  onSetTarget
}: SalesEmployeeColumnsOptions): ColumnDef<SalesEmployeeKpi>[] {
  return [
    {
      id: 'select',
      meta: { pinned: 'left' },
      // 44px = đệm trái px-3 + ô w-8 (không đệm phải), khớp vị trí dính của cột Nhân viên ghim ngay sau
      size: 44,
      enableSorting: false,
      // Chọn/bỏ chọn tất cả nhân viên của trang hiện tại, các dòng đã chọn ở trang khác giữ nguyên
      header: ({ table }) => (
        <div className='flex w-8 items-center'>
          <Checkbox
            aria-label='Chọn tất cả nhân viên trong trang'
            checked={table.getIsAllPageRowsSelected()}
            onCheckedChange={(value) => table.toggleAllPageRowsSelected(Boolean(value))}
          />
        </div>
      ),
      cell: ({ row }) => (
        <div className={cn('flex flex-col justify-center', 'w-8')}>
          <Checkbox
            aria-label={`Chọn nhân viên ${row.original.sale.fullName}`}
            checked={row.getIsSelected()}
            onCheckedChange={(value) => row.toggleSelected(Boolean(value))}
          />
        </div>
      )
    },
    {
      id: 'name',
      meta: { pinned: 'left' },
      enableSorting: false,
      header: ({ column }: { column: Column<SalesEmployeeKpi, unknown> }) => (
        <DataTableColumnHeader column={column} title='Nhân viên' />
      ),
      cell: ({ row }) => (
        <div className={cn('flex flex-col justify-center', 'min-w-[200px] gap-0.5')}>
          <span className='flex items-center gap-2'>
            <span className='font-medium text-foreground'>{row.original.sale.fullName}</span>
            {!row.original.sale.hasPassword && (
              <StatusBadge tone={STATUS_TONE.WARNING}>{HAS_PASSWORD_LABEL.false}</StatusBadge>
            )}
          </span>
          <EmployeeSubTitle employee={row.original} />
        </div>
      )
    },
    {
      id: 'targetKpi',
      meta: { align: 'right' },
      enableSorting: false,
      header: ({ column }: { column: Column<SalesEmployeeKpi, unknown> }) => (
        <DataTableColumnHeader column={column} title='Mục tiêu DT' />
      ),
      cell: ({ row }) => {
        const { revenueTarget } = row.original;
        return (
          <div className={cn('flex flex-col justify-center', 'min-w-[140px] gap-0.5 font-normal')}>
            {revenueTarget === null ? (
              <span className='text-muted-foreground'>Chưa đặt</span>
            ) : (
              <span className='text-foreground'>{formatVnd(revenueTarget)}</span>
            )}
          </div>
        );
      }
    },
    {
      id: 'netRevenue',
      meta: { align: 'right' },
      enableSorting: false,
      header: ({ column }: { column: Column<SalesEmployeeKpi, unknown> }) => (
        <DataTableColumnHeader column={column} title='DT thuần' />
      ),
      cell: ({ row }) => (
        <div
          className={cn(
            'flex flex-col justify-center',
            'min-w-[150px] font-medium text-foreground'
          )}
        >
          {formatVnd(row.original.netRevenue)}
        </div>
      )
    },
    {
      id: 'kpiAchievementRate',
      enableSorting: false,
      header: ({ column }: { column: Column<SalesEmployeeKpi, unknown> }) => (
        <DataTableColumnHeader column={column} title='Đã đạt' />
      ),
      cell: ({ row }) => (
        <div className={cn('flex flex-col justify-center', 'min-w-[100px]')}>
          <KpiAchievementBadge rate={row.original.achievedPercent} />
        </div>
      )
    },
    {
      id: 'stopCount',
      enableSorting: false,
      header: ({ column }: { column: Column<SalesEmployeeKpi, unknown> }) => (
        <DataTableColumnHeader column={column} title='Lượt ghé' />
      ),
      cell: ({ row }) => (
        <div
          className={cn(
            'flex flex-col justify-center',
            'min-w-[120px] font-normal text-foreground'
          )}
        >
          {row.original.visitTarget ? `${row.original.visits} / ${row.original.visitTarget}` : '—'}
        </div>
      )
    },
    {
      id: 'achievedNewCustomer',
      enableSorting: false,
      header: ({ column }: { column: Column<SalesEmployeeKpi, unknown> }) => (
        <DataTableColumnHeader column={column} title='Khách mới' />
      ),
      cell: ({ row }) => (
        <div
          className={cn(
            'flex flex-col justify-center',
            'min-w-[140px] font-normal text-foreground'
          )}
        >
          {row.original.newCustomerTarget
            ? `${row.original.newCustomers} / ${row.original.newCustomerTarget}`
            : '—'}
        </div>
      )
    },
    {
      id: 'rateCount',
      enableSorting: false,
      header: ({ column }: { column: Column<SalesEmployeeKpi, unknown> }) => (
        <DataTableColumnHeader column={column} title='Đánh giá tốt' />
      ),
      cell: ({ row }) => (
        <div className={cn('flex flex-col justify-center', 'min-w-[140px] gap-0.5 font-normal')}>
          <span className='text-foreground'>{row.original.goodRate}%</span>
          <span className={SUBTITLE_CLASS}>{row.original.goodCount} lượt</span>
        </div>
      )
    },
    {
      id: 'status',
      enableSorting: false,
      header: ({ column }: { column: Column<SalesEmployeeKpi, unknown> }) => (
        <DataTableColumnHeader column={column} title='Trạng thái' />
      ),
      cell: ({ row }) => (
        <div className={cn('flex flex-col justify-center', 'min-w-[140px]')}>
          <EmployeeStatusBadge status={row.original.sale.status} />
        </div>
      )
    },
    {
      id: 'actions',
      header: ({ column }: { column: Column<SalesEmployeeKpi, unknown> }) => (
        <DataTableColumnHeader column={column} title='Thao tác' className={cn('text-center')} />
      ),
      enableSorting: false,
      cell: ({ row }) => {
        const employee = row.original;
        return (
          <div
            className={cn(
              'flex flex-col justify-center',
              'min-w-[120px] flex-row items-center justify-center gap-1'
            )}
          >
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant='ghost'
                  size='icon'
                  className='text-primary'
                  aria-label={`Đặt mục tiêu cho ${employee.sale.fullName}`}
                  onClick={() => onSetTarget(employee)}
                >
                  <Icons.iconTarget className='size-4' aria-hidden='true' />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Đặt mục tiêu</TooltipContent>
            </Tooltip>
          </div>
        );
      }
    }
  ];
}
