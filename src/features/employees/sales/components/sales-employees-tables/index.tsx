import { useMemo } from 'react';
import {
  getCoreRowModel,
  useReactTable,
  type OnChangeFn,
  type PaginationState,
  type RowSelectionState
} from '@tanstack/react-table';
import { useQuery } from '@tanstack/react-query';
import { DataTable } from '@/components/ui/table/data-table';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import { getApiErrorCode } from '@/lib/api-error';
import { salesEmployeesQueryOptions } from '../../api/queries';
import type { SalesEmployeeKpi, SalesEmployeeListResponse } from '../../api/types';
import type { EmployeesToolbarFilters } from '@/features/employees/shared/api/types';
import type { EmployeeListFilterParams } from '@/features/employees/shared/api/types';
import { EmployeesToolbar } from '@/features/employees/shared/components/employees-toolbar';
import { useEmployeesUrlState } from '@/features/employees/shared/hooks/use-employees-url-state';
import { useSearch } from '@tanstack/react-router';
import { useExpandedRow } from '@/hooks/use-expanded-row';
import { SalesEmployeeProfilePanel } from '../sales-employee-profile';
import { getSalesEmployeeColumns } from './columns';
import { formatVnd } from '@/shared/utils';

// Dữ liệu rỗng khi đang tải lần đầu: bảng thật vẫn hiện (toolbar, tiêu đề cột, phân trang), các dòng là ô giữ chỗ
const EMPTY_RESPONSE: SalesEmployeeListResponse = {
  data: [],
  total: 0,
  totals: {
    revenueTarget: null,
    netRevenue: 0,
    visits: 0,
    visitTarget: null,
    newCustomers: 0,
    newCustomerTarget: null
  },
  page: 1,
  pageSize: 10,
  totalPages: 1
};

// Các dòng đang được chọn, khóa là id nhân viên. Giữ cả dòng để chọn được qua nhiều trang
export type SelectedSalesRows = Record<string, SalesEmployeeKpi>;

interface SalesEmployeesTableProps {
  selectedRows: SelectedSalesRows;
  onSelectedRowsChange: (rows: SelectedSalesRows) => void;
  onSetTargets: () => void;
  onSetEmployeeTarget: (employee: SalesEmployeeKpi) => void;
  onTransferRoute: () => void;
}

export function SalesEmployeesTable({
  selectedRows,
  onSelectedRowsChange,
  onSetTargets,
  onSetEmployeeTarget,
  onTransferRoute
}: SalesEmployeesTableProps) {
  const { filters, pagination, setFilters, resetFilters, setPagination } = useEmployeesUrlState();

  const params: EmployeeListFilterParams = {
    ...filters,
    page: pagination.pageIndex + 1,
    pageSize: pagination.pageSize
  };

  const employeesQuery = useQuery(salesEmployeesQueryOptions(params));

  // KPI_003: lọc theo KPI mà số nhân viên khớp tìm kiếm + trạng thái quá 500. Giữ thanh lọc để người dùng thu hẹp
  if (employeesQuery.isError && getApiErrorCode(employeesQuery.error) === 'KPI_003') {
    return (
      <div className='flex flex-col gap-4'>
        <EmployeesToolbar
          searchAriaLabel='Tìm kiếm nhân viên kinh doanh'
          periodAriaLabel='Chọn kỳ đánh giá KPI'
          filters={filters}
          onFiltersChange={setFilters}
          onReset={resetFilters}
          showKpiFilter
          showPasswordFilter
        />
        <div className='bg-card flex min-h-64 flex-col items-center justify-center gap-2 rounded-lg border p-6 text-center'>
          <Icons.warning className='text-destructive size-6' aria-hidden='true' />
          <p className='font-medium'>Có quá nhiều nhân viên khớp bộ lọc</p>
          <p className='text-muted-foreground text-sm'>
            Vui lòng thu hẹp tìm kiếm hoặc trạng thái rồi thử lại.
          </p>
        </div>
      </div>
    );
  }

  if (employeesQuery.isError) {
    return (
      <div className='bg-card flex min-h-64 flex-col items-center justify-center gap-3 rounded-lg border p-6 text-center'>
        <Icons.warning className='text-destructive size-6' aria-hidden='true' />
        <div>
          <p className='font-medium'>Không thể tải danh sách nhân viên kinh doanh</p>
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
    <SalesEmployeesTableContent
      data={employeesQuery.data ?? EMPTY_RESPONSE}
      isLoading={employeesQuery.isPending}
      pagination={pagination}
      selectedRows={selectedRows}
      onSelectedRowsChange={onSelectedRowsChange}
      filters={filters}
      onPaginationChange={setPagination}
      onFiltersChange={setFilters}
      onReset={resetFilters}
      onSetTargets={onSetTargets}
      onSetEmployeeTarget={onSetEmployeeTarget}
      onTransferRoute={onTransferRoute}
    />
  );
}

interface SalesEmployeesTableContentProps {
  isLoading?: boolean;
  data: SalesEmployeeListResponse;
  pagination: PaginationState;
  selectedRows: SelectedSalesRows;
  onSelectedRowsChange: (rows: SelectedSalesRows) => void;
  filters: EmployeesToolbarFilters;
  onPaginationChange: React.Dispatch<React.SetStateAction<PaginationState>>;
  onFiltersChange: (filters: EmployeesToolbarFilters) => void;
  onReset: () => void;
  onSetTargets: () => void;
  onSetEmployeeTarget: (employee: SalesEmployeeKpi) => void;
  onTransferRoute: () => void;
}

function SalesEmployeesTableContent({
  isLoading = false,
  data,
  pagination,
  selectedRows,
  onSelectedRowsChange,
  filters,
  onPaginationChange,
  onFiltersChange,
  onReset,
  onSetTargets,
  onSetEmployeeTarget,
  onTransferRoute
}: SalesEmployeesTableContentProps) {
  const initialExpandedId = useSearch({ strict: false, select: (search) => search.expanded }) as
    | number
    | undefined;
  const { expandedId, toggle } = useExpandedRow(
    data.data.map((employee) => employee.sale.id),
    initialExpandedId
  );
  const { totals } = data;
  const columns = useMemo(
    () =>
      getSalesEmployeeColumns({
        onSetTarget: onSetEmployeeTarget
      }),
    [onSetEmployeeTarget]
  );

  const rowSelection = useMemo<RowSelectionState>(
    () => Object.fromEntries(Object.keys(selectedRows).map((id) => [id, true])),
    [selectedRows]
  );

  // Dòng trên trang hiện tại lấy dữ liệu mới nhất, dòng đã chọn ở trang khác giữ nguyên
  const handleRowSelectionChange: OnChangeFn<RowSelectionState> = (updater) => {
    const next = typeof updater === 'function' ? updater(rowSelection) : updater;
    const nextRows: SelectedSalesRows = {};
    for (const employee of data.data) {
      const id = String(employee.sale.id);
      if (next[id]) nextRows[id] = employee;
    }
    for (const id of Object.keys(selectedRows)) {
      if (next[id] && !nextRows[id]) nextRows[id] = selectedRows[id];
    }
    onSelectedRowsChange(nextRows);
  };

  const table = useReactTable({
    data: data.data,
    columns,
    pageCount: data.totalPages,
    initialState: { columnPinning: { right: ['actions'] } },
    state: { pagination, rowSelection },
    onPaginationChange,
    onRowSelectionChange: handleRowSelectionChange,
    manualPagination: true,
    getRowId: (employee) => String(employee.sale.id),
    getCoreRowModel: getCoreRowModel()
  });

  return (
    <DataTable
      isLoading={isLoading}
      table={table}
      totalRows={data.total}
      selectedCount={Object.keys(selectedRows).length}
      onRowClick={(row) => toggle(row.original.sale.id)}
      renderSubComponent={({ row }) =>
        expandedId === row.original.sale.id ? (
          <SalesEmployeeProfilePanel employeeId={String(row.original.sale.id)} />
        ) : null
      }
      summaryRow={{
        name: 'Tổng cộng',
        targetKpi: totals.revenueTarget === null ? 'Chưa đặt' : formatVnd(totals.revenueTarget),
        netRevenue: formatVnd(totals.netRevenue),
        stopCount: totals.visitTarget ? `${totals.visits} / ${totals.visitTarget}` : '—',
        achievedNewCustomer: totals.newCustomerTarget
          ? `${totals.newCustomers} / ${totals.newCustomerTarget}`
          : '—'
      }}
    >
      <EmployeesToolbar
        searchAriaLabel='Tìm kiếm nhân viên kinh doanh'
        periodAriaLabel='Chọn kỳ đánh giá KPI'
        filters={filters}
        onFiltersChange={onFiltersChange}
        onReset={onReset}
        showKpiFilter
        showPasswordFilter
        actions={
          <>
            <Button variant='outline' onClick={onSetTargets}>
              <Icons.iconTarget className='size-4' aria-hidden='true' />
              Đặt mục tiêu
            </Button>
            <Button variant='outline' onClick={onTransferRoute}>
              <Icons.routes className='size-4' aria-hidden='true' />
              Chuyển tuyến
            </Button>
          </>
        }
      />
    </DataTable>
  );
}
