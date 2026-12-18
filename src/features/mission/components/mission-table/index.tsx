import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useDataTable } from '@/hooks/use-data-table';
import { useExpandedRow } from '@/hooks/use-expanded-row';
import { DataTable } from '@/components/ui/table/data-table';
import { missionsQueryOptions } from '../../api/queries';
import type { MissionFilters, MissionListResponse } from '../../api/types';
import type { MissionToolbarFilters } from '../../schemas/search';
import { MissionDetailPanel } from '../mission-detail-panel';
import { ListError } from '@/components/list-error';
import { MissionToolbar, type AssigneeOption } from '../mission-toolbar';
import { MISSION_TASK_STATUS } from '@/constants';
import { MISSION_TASK_STATUS_LABEL } from '../../constants';
import { pickStatuses, toDueRange } from '../../utils';
import { useMissionFilters } from '../../filters/use-mission-filters';
import { getMissionColumns } from './columns';

const STATUS_OPTIONS = Object.values(MISSION_TASK_STATUS).map((value) => ({
  value,
  label: MISSION_TASK_STATUS_LABEL[value]
}));

// Dữ liệu rỗng khi đang tải lần đầu: bảng thật vẫn hiện (toolbar, tiêu đề cột, phân trang), các dòng là ô giữ chỗ
const EMPTY_RESPONSE: MissionListResponse = {
  items: [],
  meta: { total: 0, offset: 0, limit: 10 }
};

// Tab "Theo nhiệm vụ": mỗi dòng là một nhiệm vụ
export function MissionTable() {
  const { filters, page, perPage, handleFiltersChange, assigneeOptions } = useMissionFilters();

  const params: MissionFilters = {
    search: filters.search,
    status: pickStatuses(filters.status, MISSION_TASK_STATUS),
    assigneeUserId: filters.assignee,
    assigneeRole: filters.assigneeRole,
    ...toDueRange(filters.dateFrom, filters.dateTo),
    limit: perPage,
    offset: (page - 1) * perPage
  };

  const missionsQuery = useQuery(missionsQueryOptions(params));

  if (missionsQuery.isError) {
    return (
      <ListError title='Không thể tải danh sách nhiệm vụ' onRetry={() => missionsQuery.refetch()} />
    );
  }

  return (
    <MissionTableContent
      data={missionsQuery.data ?? EMPTY_RESPONSE}
      isLoading={missionsQuery.isPending}
      filters={filters}
      onFiltersChange={handleFiltersChange}
      assigneeOptions={assigneeOptions}
    />
  );
}

interface MissionTableContentProps {
  data: MissionListResponse;
  isLoading: boolean;
  filters: MissionToolbarFilters;
  onFiltersChange: (filters: MissionToolbarFilters) => void;
  assigneeOptions: AssigneeOption[];
}

function MissionTableContent({
  data,
  isLoading,
  filters,
  onFiltersChange,
  assigneeOptions
}: MissionTableContentProps) {
  const columns = useMemo(() => getMissionColumns(), []);
  const { expandedId, toggle } = useExpandedRow(data.items.map((item) => item.id));

  // Phân trang (page, perPage) đồng bộ với URL qua useDataTable
  const { table } = useDataTable({
    data: data.items,
    columns,
    pageCount: Math.max(1, Math.ceil(data.meta.total / data.meta.limit)),
    getRowId: (item) => String(item.id),
    shallow: false,
    debounceMs: 400
  });

  return (
    <DataTable
      isLoading={isLoading}
      table={table}
      totalRows={data.meta.total}
      onRowClick={(row) => toggle(row.original.id)}
      renderSubComponent={({ row }) =>
        expandedId === row.original.id ? <MissionDetailPanel missionId={row.original.id} /> : null
      }
    >
      <div className='flex w-full flex-col gap-3'>
        <MissionToolbar
          statusOptions={STATUS_OPTIONS}
          filters={filters}
          onFiltersChange={onFiltersChange}
          assigneeOptions={assigneeOptions}
        />
      </div>
    </DataTable>
  );
}
