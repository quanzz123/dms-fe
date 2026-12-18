import { useEffect, useState } from 'react';
import { getCoreRowModel, useReactTable, type PaginationState } from '@tanstack/react-table';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { DataTable } from '@/components/ui/table/data-table';
import { customerVisitsOptions } from '../../../../../api/queries';
import type { CustomerVisit } from '../../../../../api/types';
import { recentVisitColumns } from './columns';

const INITIAL_PAGINATION: PaginationState = { pageIndex: 0, pageSize: 10 };
const EMPTY_ITEMS: CustomerVisit[] = [];

interface RecentVisitsDialogProps {
  customerId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function RecentVisitsDialog({ customerId, open, onOpenChange }: RecentVisitsDialogProps) {
  const [pagination, setPagination] = useState<PaginationState>(INITIAL_PAGINATION);

  // Mở lại popup luôn bắt đầu từ trang đầu
  useEffect(() => {
    if (!open) setPagination(INITIAL_PAGINATION);
  }, [open]);

  const { data, isPending, isError, refetch } = useQuery({
    ...customerVisitsOptions(customerId, {
      limit: pagination.pageSize,
      offset: pagination.pageIndex * pagination.pageSize
    }),
    enabled: open
  });

  const items = data?.items ?? EMPTY_ITEMS;
  const total = data?.meta.total ?? 0;

  const table = useReactTable({
    data: items,
    columns: recentVisitColumns,
    pageCount: Math.max(1, Math.ceil(total / pagination.pageSize)),
    state: { pagination },
    onPaginationChange: setPagination,
    manualPagination: true,
    getRowId: (visit) => String(visit.id),
    getCoreRowModel: getCoreRowModel()
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='flex max-h-[90vh] flex-col sm:max-w-4xl'>
        <DialogHeader>
          <DialogTitle>Lượt ghé gần đây</DialogTitle>
          <DialogDescription>Danh sách tất cả lượt ghé của khách hàng.</DialogDescription>
        </DialogHeader>

        <div className='min-h-0 flex-1 overflow-y-auto'>
          {isPending ? (
            <div className='text-muted-foreground flex min-h-24 items-center justify-center rounded-lg border bg-card text-sm'>
              Đang tải...
            </div>
          ) : isError ? (
            <div className='text-muted-foreground flex min-h-24 flex-col items-center justify-center gap-2 rounded-lg border bg-card text-sm'>
              Không tải được danh sách lượt ghé.
              <Button variant='outline' size='sm' onClick={() => void refetch()}>
                Thử lại
              </Button>
            </div>
          ) : (
            <DataTable table={table} totalRows={total} fitContent />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
