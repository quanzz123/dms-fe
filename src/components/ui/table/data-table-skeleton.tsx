import type { Column, Table as TanstackTable } from '@tanstack/react-table';
import { Skeleton } from '@/components/ui/skeleton';
import { TableCell, TableRow } from '@/components/ui/table';
import { getCommonPinningStyles } from '@/lib/data-table';
import { cn } from '@/lib/utils';

// Skeleton của bảng dựng từ chính bảng thật: DataTable khi `isLoading` vẫn vẽ toolbar, tiêu đề cột và
// phân trang thật, chỉ thay các dòng bằng ô giữ chỗ cao đúng h-14 như dòng thật.
// Mỗi cột chọn kiểu giữ chỗ qua `meta.skeleton` (mặc định 2 dòng chữ như CellStack).

export type CellSkeletonVariant =
  | 'stack'
  | 'text'
  | 'badge'
  | 'avatar'
  | 'number'
  | 'images'
  | 'actions';

// Độ rộng thay đổi theo cột để các dòng giữ chỗ trông tự nhiên, không đều tăm tắp
const PRIMARY_WIDTHS = ['w-32', 'w-24', 'w-28', 'w-36', 'w-20'];
const SECONDARY_WIDTHS = ['w-20', 'w-16', 'w-24', 'w-20', 'w-12'];

export function CellSkeleton({
  variant = 'stack',
  index = 0
}: {
  variant?: CellSkeletonVariant;
  index?: number;
}) {
  const primary = PRIMARY_WIDTHS[index % PRIMARY_WIDTHS.length];
  const secondary = SECONDARY_WIDTHS[index % SECONDARY_WIDTHS.length];

  switch (variant) {
    case 'text':
      return <Skeleton className={cn('h-4', primary)} />;
    case 'number':
      return <Skeleton className='h-4 w-16' />;
    case 'images':
      return (
        <div className='flex -space-x-2'>
          <Skeleton className='ring-card size-10 rounded-md ring-2' />
          <Skeleton className='ring-card size-10 rounded-md ring-2' />
        </div>
      );
    case 'badge':
      return <Skeleton className='h-6 w-24 rounded-full' />;
    case 'actions':
      return <Skeleton className='h-8 w-24' />;
    case 'avatar':
      return (
        <div className='flex items-center gap-3'>
          <Skeleton className='size-9 shrink-0 rounded-full' />
          <div className='flex flex-col gap-2'>
            <Skeleton className={cn('h-4', primary)} />
            <Skeleton className={cn('h-3', secondary)} />
          </div>
        </div>
      );
    default:
      return (
        <div className='flex flex-col gap-2'>
          <Skeleton className={cn('h-4', primary)} />
          <Skeleton className={cn('h-3', secondary)} />
        </div>
      );
  }
}

// Số dòng giữ chỗ: bằng số dòng mỗi trang (tối đa 10) để chiều cao gần với bảng thật
export function getSkeletonRowCount<TData>(table: TanstackTable<TData>) {
  return Math.min(Math.max(table.getState().pagination?.pageSize ?? 10, 1), 10);
}

export function DataTableSkeletonRows<TData>({ table }: { table: TanstackTable<TData> }) {
  const columns = table.getVisibleLeafColumns();
  const rowCount = getSkeletonRowCount(table);

  return (
    <>
      {Array.from({ length: rowCount }, (_, rowIndex) => (
        <TableRow key={rowIndex} className='hover:bg-transparent' aria-hidden='true'>
          {columns.map((column, columnIndex) => (
            <TableCell
              key={column.id}
              className={cn('h-14', column.getIsPinned() && 'bg-card')}
              style={getCommonPinningStyles({ column: column as Column<TData> })}
            >
              <CellSkeleton
                variant={getColumnVariant(column)}
                index={columnIndex + (rowIndex % 2)}
              />
            </TableCell>
          ))}
        </TableRow>
      ))}
    </>
  );
}

// Kiểu mặc định theo id cột dùng chung giữa các bảng; cột khác cần kiểu riêng thì đặt `meta.skeleton`
const VARIANT_BY_COLUMN_ID: Record<string, CellSkeletonVariant> = {
  actions: 'actions',
  select: 'text',
  status: 'badge',
  orderStatus: 'badge',
  type: 'badge',
  successRate: 'badge',
  kpiAchievementRate: 'badge',
  images: 'images',
  email: 'text',
  phoneNumber: 'text',
  createdAt: 'text',
  updatedAt: 'text',
  lastLoginAt: 'text',
  dateRange: 'text',
  scope: 'text',
  roles: 'badge',
  debt: 'number',
  debtLimit: 'number',
  codAmount: 'number',
  targetKpi: 'number',
  netRevenue: 'number',
  totalReceived: 'number',
  totalDelivered: 'number',
  totalFailed: 'number',
  totalHolding: 'number',
  stopCount: 'number',
  rateCount: 'number',
  achievedNewCustomer: 'number'
};

function getColumnVariant<TData>(column: Column<TData>): CellSkeletonVariant {
  return column.columnDef.meta?.skeleton ?? VARIANT_BY_COLUMN_ID[column.id] ?? 'stack';
}
