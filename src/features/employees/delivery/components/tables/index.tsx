import { useMemo } from 'react';
import { getCoreRowModel, useReactTable, type PaginationState } from '@tanstack/react-table';
import { useQuery } from '@tanstack/react-query';
import { DataTable } from '@/components/ui/table/data-table';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import { deliveryEmployeesQueryOptions } from '../../api/queries';
import type { DeliveryEmployeeListResponse } from '../../api/types';
import type { EmployeesToolbarFilters } from '@/features/employees/shared/api/types';
import type { EmployeeListFilterParams } from '@/features/employees/shared/api/types';
import { EmployeesToolbar } from '@/features/employees/shared/components/employees-toolbar';
import { useEmployeesUrlState } from '@/features/employees/shared/hooks/use-employees-url-state';
import { useExpandedRow } from '@/hooks/use-expanded-row';
import { DeliveryEmployeeProfilePanel } from '../delivery-employee-profile';
import { getDeliveryEmployeeColumns } from './columns';

// Dữ liệu rỗng khi đang tải lần đầu: bảng thật vẫn hiện (toolbar, tiêu đề cột, phân trang), các dòng là ô giữ chỗ
const EMPTY_RESPONSE: DeliveryEmployeeListResponse = {
  data: [],
  total: 0,
  totals: { takenOrders: null, deliveredAttempts: null, failedAttempts: null, heldOrders: null },
  page: 1,
  pageSize: 10,
  totalPages: 1
};

export function DeliveryEmployeesTable() {
  const { filters, pagination, setFilters, resetFilters, setPagination } = useEmployeesUrlState();

  const params: EmployeeListFilterParams = {
    ...filters,
    page: pagination.pageIndex + 1,
    pageSize: pagination.pageSize
  };

  const employeesQuery = useQuery(deliveryEmployeesQueryOptions(params));

  if (employeesQuery.isError) {
    return (
      <div className='bg-card flex min-h-64 flex-col items-center justify-center gap-3 rounded-lg border p-6 text-center'>
        <Icons.warning className='text-destructive size-6' aria-hidden='true' />
        <div>
          <p className='font-medium'>Không thể tải danh sách nhân viên giao hàng</p>
          <p className='text-muted-foreground mt-1 text-sm'>
            Vui lòng kiểm tra kết nối và thử lại.
          </p>
        </div>
        <Button variant='outline' size='sm' onClick={() => employeesQuery.refetch()}>
          Thử lại
        </Button>
      </div>
    );
  }

  return (
    <DeliveryEmployeesTableContent
      data={employeesQuery.data ?? EMPTY_RESPONSE}
      isLoading={employeesQuery.isPending}
      pagination={pagination}
      filters={filters}
      onPaginationChange={setPagination}
      onFiltersChange={setFilters}
      onReset={resetFilters}
    />
  );
}

interface DeliveryEmployeesTableContentProps {
  isLoading?: boolean;
  data: DeliveryEmployeeListResponse;
  pagination: PaginationState;
  filters: EmployeesToolbarFilters;
  onPaginationChange: React.Dispatch<React.SetStateAction<PaginationState>>;
  onFiltersChange: (filters: EmployeesToolbarFilters) => void;
  onReset: () => void;
}

function DeliveryEmployeesTableContent({
  isLoading = false,
  data,
  pagination,
  filters,
  onPaginationChange,
  onFiltersChange,
  onReset
}: DeliveryEmployeesTableContentProps) {
  const { expandedId, toggle } = useExpandedRow(data.data.map((employee) => employee.driver.id));
  const columns = useMemo(() => getDeliveryEmployeeColumns(), []);

  const table = useReactTable({
    data: data.data,
    columns,
    pageCount: data.totalPages,
    state: { pagination },
    onPaginationChange,
    manualPagination: true,
    getRowId: (employee) => String(employee.driver.id),
    getCoreRowModel: getCoreRowModel()
  });

  return (
    <DataTable
      isLoading={isLoading}
      table={table}
      totalRows={data.total}
      onRowClick={(row) => toggle(row.original.driver.id)}
      renderSubComponent={({ row }) =>
        expandedId === row.original.driver.id ? (
          <DeliveryEmployeeProfilePanel employeeId={String(row.original.driver.id)} />
        ) : null
      }
      summaryRow={{
        name: 'Tổng cộng',
        totalReceived: data.totals.takenOrders ?? '—',
        totalDelivered: data.totals.deliveredAttempts ?? '—',
        totalFailed: data.totals.failedAttempts ?? '—',
        totalHolding: data.totals.heldOrders ?? '—'
      }}
    >
      <EmployeesToolbar
        searchAriaLabel='Tìm kiếm nhân viên giao hàng'
        periodAriaLabel='Chọn kỳ thống kê'
        showDateRange
        filters={filters}
        onFiltersChange={onFiltersChange}
        onReset={onReset}
      />
    </DataTable>
  );
}
