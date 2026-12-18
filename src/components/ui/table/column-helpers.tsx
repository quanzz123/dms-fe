import type { ColumnDef } from '@tanstack/react-table';
import { DataTableColumnHeader } from '@/components/ui/table/data-table-column-header';
import { cn } from '@/lib/utils';

interface CreateColumnOptions {
  headerClassName?: string;
  cellClassName?: string;
}

// Cột chỉ để hiển thị (không sắp xếp) với tiêu đề và ô theo style chung của bảng
export function createColumn<TData>(
  id: string,
  title: string,
  render: (item: TData) => React.ReactNode,
  { headerClassName, cellClassName }: CreateColumnOptions = {}
): ColumnDef<TData> {
  return {
    id,
    enableSorting: false,
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title={title} className={cn(headerClassName)} />
    ),
    cell: ({ row }) => (
      <div className={cn('flex flex-col justify-center', cellClassName)}>
        {render(row.original)}
      </div>
    )
  };
}

// Ô 2 dòng chuẩn của bảng: dòng chính + dòng phụ màu nhạt (mã, địa chỉ, vai trò...)
export function CellStack({
  primary,
  secondary,
  emphasis = false,
  className
}: {
  primary: React.ReactNode;
  secondary?: React.ReactNode;
  // Cột chính của bảng (tên, mã) dùng chữ đậm vừa
  emphasis?: boolean;
  className?: string;
}) {
  return (
    <div className={cn('flex min-w-0 flex-col justify-center gap-0.5', className)}>
      <span className={cn(emphasis && 'font-medium')}>{primary}</span>
      {secondary && <span className='text-muted-foreground truncate text-sm'>{secondary}</span>}
    </div>
  );
}
