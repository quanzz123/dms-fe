import { useMemo, useState } from 'react';
import {
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type SortingState
} from '@tanstack/react-table';
import { useQuery } from '@tanstack/react-query';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/ui/table/data-table';
import { useEmployeesUrlState } from '@/features/employees/shared/hooks/use-employees-url-state';
import { delegationsQueryOptions } from '../../api/queries';
import type { Delegation, DelegationsResponse } from '../../api/types';
import { useSubstituteDeliveryFilters } from '../../hooks/use-substitute-delivery-filters';
import { CancelDelegationAlert } from '../cancel-delegation-alert';
import { EndEarlyDelegationAlert } from '../end-early-delegation-alert';
import { SubstituteDeliveryFormDialog } from '../substitute-delivery-form-dialog';
import { getDelegationColumns } from './columns';

// Dữ liệu rỗng khi đang tải lần đầu: bảng thật vẫn hiện (toolbar, tiêu đề cột, phân trang), các dòng là ô giữ chỗ
export const EMPTY_RESPONSE: DelegationsResponse = {
  items: [],
  meta: { total: 0, offset: 0, limit: 10 }
};

interface SubstituteDeliveriesTableProps {
  absentUserId?: number;
  // Thanh lọc đặt bên trong DataTable để bảng lấp đầy phần còn lại của trang, giống các tab khác
  toolbar?: React.ReactNode;
}

export function SubstituteDeliveriesTable({
  absentUserId: absentUserIdProp,
  toolbar
}: SubstituteDeliveriesTableProps = {}) {
  const { pagination, setPagination } = useEmployeesUrlState();
  const {
    status,
    keyword,
    fromDate,
    toDate,
    absentUserId: absentUserIdFromUrl
  } = useSubstituteDeliveryFilters();
  const absentUserId = absentUserIdProp ?? absentUserIdFromUrl;

  const delegationsQuery = useQuery(
    delegationsQueryOptions({
      page: pagination.pageIndex + 1,
      pageSize: pagination.pageSize,
      absentUserId,
      status,
      search: keyword,
      fromDate,
      toDate
    })
  );

  if (delegationsQuery.isError) {
    return (
      <div className='bg-card flex min-h-64 flex-col items-center justify-center gap-3 rounded-lg border p-6 text-center'>
        <Icons.warning className='text-destructive size-6' aria-hidden='true' />
        <div>
          <p className='font-medium'>Không thể tải danh sách giao thay</p>
          <p className='text-muted-foreground mt-1 text-sm'>
            Vui lòng kiểm tra kết nối và thử lại.
          </p>
        </div>
        <Button variant='outline' size='sm' onClick={() => delegationsQuery.refetch()}>
          Thử lại
        </Button>
      </div>
    );
  }

  return (
    <SubstituteDeliveriesTableContent
      data={delegationsQuery.data ?? EMPTY_RESPONSE}
      isLoading={delegationsQuery.isPending}
      pagination={pagination}
      onPaginationChange={setPagination}
      toolbar={toolbar}
    />
  );
}

interface SubstituteDeliveriesTableContentProps {
  isLoading?: boolean;
  data: DelegationsResponse;
  pagination: ReturnType<typeof useEmployeesUrlState>['pagination'];
  onPaginationChange: ReturnType<typeof useEmployeesUrlState>['setPagination'];
  hideAbsentUser?: boolean;
  toolbar?: React.ReactNode;
  // Bảng nằm trong panel (tab Giao thay của hồ sơ nhân viên): cao theo số dòng thay vì lấp đầy trang
  fitContent?: boolean;
}

export function SubstituteDeliveriesTableContent({
  isLoading = false,
  data,
  pagination,
  onPaginationChange,
  hideAbsentUser,
  toolbar,
  fitContent
}: SubstituteDeliveriesTableContentProps) {
  const [editingDelegation, setEditingDelegation] = useState<Delegation | null>(null);
  const [cancellingDelegation, setCancellingDelegation] = useState<Delegation | null>(null);
  const [endingEarlyDelegation, setEndingEarlyDelegation] = useState<Delegation | null>(null);

  const columns = useMemo(
    () =>
      getDelegationColumns({
        onEdit: (delegation) => setEditingDelegation(delegation),
        onCancel: (delegation) => setCancellingDelegation(delegation),
        onEndEarly: (delegation) => setEndingEarlyDelegation(delegation),
        hideAbsentUser
      }),
    [hideAbsentUser]
  );

  // Sắp xếp ngay trên client, chỉ áp dụng cho các dòng của trang đang xem
  const [sorting, setSorting] = useState<SortingState>([]);

  const table = useReactTable({
    data: data.items,
    columns,
    pageCount: Math.max(1, Math.ceil(data.meta.total / pagination.pageSize)),
    state: { pagination, sorting },
    onPaginationChange,
    onSortingChange: setSorting,
    manualPagination: true,
    getRowId: (delegation) => String(delegation.id),
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel()
  });

  return (
    <>
      <DataTable
        isLoading={isLoading}
        table={table}
        totalRows={data.meta.total}
        fitContent={fitContent}
      >
        {toolbar}
      </DataTable>
      <SubstituteDeliveryFormDialog
        open={!!editingDelegation}
        onOpenChange={(open) => !open && setEditingDelegation(null)}
        delegation={editingDelegation}
      />
      <CancelDelegationAlert
        delegation={cancellingDelegation}
        onOpenChange={(open) => !open && setCancellingDelegation(null)}
      />
      <EndEarlyDelegationAlert
        delegation={endingEarlyDelegation}
        onOpenChange={(open) => !open && setEndingEarlyDelegation(null)}
      />
    </>
  );
}
