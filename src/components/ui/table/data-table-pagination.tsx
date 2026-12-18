import type { Table } from '@tanstack/react-table';
import { Icons } from '@/components/icons';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

interface DataTablePaginationProps<TData> extends React.ComponentProps<'div'> {
  table: Table<TData>;
  pageSizeOptions?: number[];
  // Tổng số dòng khi phân trang phía server (mặc định đếm các dòng đã tải)
  totalRows?: number;
  // Số dòng đã chọn khi bảng giữ lựa chọn qua nhiều trang
  selectedCount?: number;
  // Đang tải: tổng số dòng chưa biết nên hiện ô giữ chỗ, các nút chuyển trang tắt
  isLoading?: boolean;
}

// Số nút số trang hiện cùng lúc (cửa sổ trượt quanh trang đang xem)
const VISIBLE_PAGES = 5;

// Các số trang hiện ra: tối đa VISIBLE_PAGES trang liên tiếp, trang đang xem nằm giữa khi có thể
export function getVisiblePages(pageIndex: number, pageCount: number) {
  const count = Math.min(VISIBLE_PAGES, pageCount);
  const start = Math.min(
    Math.max(0, pageIndex - Math.floor(VISIBLE_PAGES / 2)),
    Math.max(0, pageCount - count)
  );
  return Array.from({ length: count }, (_, i) => start + i);
}

const PAGE_BUTTON =
  'text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-ring inline-flex size-9 items-center justify-center rounded-full text-[15px] tabular-nums transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40';

// Thanh phân trang ở đáy khung bảng: chọn số dòng mỗi trang | « ‹ 1 2 3 4 5 › » | Tổng số N dòng
export function DataTablePagination<TData>({
  table,
  pageSizeOptions = [10, 20, 30, 40, 50],
  totalRows,
  selectedCount: selectedCountProp,
  isLoading = false,
  className,
  ...props
}: DataTablePaginationProps<TData>) {
  const rowCount = totalRows ?? table.getFilteredRowModel().rows.length;
  const selectedCount = selectedCountProp ?? table.getFilteredSelectedRowModel().rows.length;
  const { pageIndex, pageSize } = table.getState().pagination;
  const pageCount = Math.max(1, table.getPageCount());
  const canPrevious = !isLoading && table.getCanPreviousPage();
  const canNext = !isLoading && table.getCanNextPage();
  const pages = isLoading ? [pageIndex] : getVisiblePages(pageIndex, pageCount);

  return (
    <div
      className={cn(
        'flex w-full flex-col items-center gap-3 px-3 py-2.5 sm:flex-row sm:justify-between',
        className
      )}
      {...props}
    >
      <div className='flex items-center sm:flex-1'>
        <Select
          value={`${pageSize}`}
          disabled={isLoading}
          onValueChange={(value) => table.setPageSize(Number(value))}
        >
          <SelectTrigger className='w-[4.75rem]' aria-label='Số dòng mỗi trang'>
            <SelectValue placeholder={pageSize} />
          </SelectTrigger>
          <SelectContent side='top'>
            {pageSizeOptions.map((option) => (
              <SelectItem key={option} value={`${option}`}>
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <nav aria-label='Phân trang' className='flex items-center gap-1'>
        <button
          type='button'
          aria-label='Trang đầu'
          className={PAGE_BUTTON}
          disabled={!canPrevious}
          onClick={() => table.setPageIndex(0)}
        >
          <Icons.chevronsLeft className='size-4' />
        </button>
        <button
          type='button'
          aria-label='Trang trước'
          className={PAGE_BUTTON}
          disabled={!canPrevious}
          onClick={() => table.previousPage()}
        >
          <Icons.chevronLeft className='size-4' />
        </button>
        {pages.map((page) => {
          const active = page === pageIndex;
          return (
            <button
              key={page}
              type='button'
              aria-label={`Trang ${page + 1}`}
              aria-current={active ? 'page' : undefined}
              className={cn(
                PAGE_BUTTON,
                active &&
                  'bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary font-medium'
              )}
              disabled={isLoading && !active}
              onClick={() => table.setPageIndex(page)}
            >
              {page + 1}
            </button>
          );
        })}
        <button
          type='button'
          aria-label='Trang sau'
          className={PAGE_BUTTON}
          disabled={!canNext}
          onClick={() => table.nextPage()}
        >
          <Icons.chevronRight className='size-4' />
        </button>
        <button
          type='button'
          aria-label='Trang cuối'
          className={PAGE_BUTTON}
          disabled={!canNext}
          onClick={() => table.setPageIndex(pageCount - 1)}
        >
          <Icons.chevronsRight className='size-4' />
        </button>
      </nav>

      <div className='text-muted-foreground flex items-center justify-end text-[15px] whitespace-nowrap sm:flex-1'>
        {isLoading ? (
          <Skeleton className='h-5 w-32' />
        ) : (
          <span>
            {selectedCount > 0 && (
              <>
                Đã chọn <span className='text-foreground font-semibold'>{selectedCount}</span>{' '}
                ·{' '}
              </>
            )}
            Tổng số <span className='text-foreground font-semibold'>{rowCount}</span> dòng
          </span>
        )}
      </div>
    </div>
  );
}
