import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { MISSION_STATUS } from '@/constants';
import { useDataTable } from '@/hooks/use-data-table';
import { useExpandedRow } from '@/hooks/use-expanded-row';
import { DataTable } from '@/components/ui/table/data-table';
import { missionAssignmentsQueryOptions } from '../../api/queries';
import type { MissionAssignmentFilters, MissionAssignmentListResponse } from '../../api/types';
import type { MissionToolbarFilters } from '../../schemas/search';
import { ListError } from '@/components/list-error';
import { MissionToolbar, type AssigneeOption } from '../mission-toolbar';
import { MISSION_STATUS_LABEL } from '../../constants';
import { pickStatuses, toDueRange } from '../../utils';
import { useMissionFilters } from '../../filters/use-mission-filters';
import { getMissionAssignmentColumns } from './columns';
import { MissionDetailPanel } from '../mission-detail-panel';

const STATUS_OPTIONS = Object.values(MISSION_STATUS).map((value) => ({
  value,
  label: MISSION_STATUS_LABEL[value]
}));

// Dữ liệu rỗng khi đang tải lần đầu: bảng thật vẫn hiện, các dòng là ô giữ chỗ
const EMPTY_RESPONSE: MissionAssignmentListResponse = {
  items: [],
  meta: { total: 0, offset: 0, limit: 10 }
};

// Tab "Theo từng người": mỗi dòng là kết quả của một người trong một nhiệm vụ
export function MissionAssignmentTable() {
  const { filters, page, perPage, handleFiltersChange, assigneeOptions } = useMissionFilters();

  const { assignee, dateFrom, dateTo, search, status } = filters;
  const params: MissionAssignmentFilters = {
    search,
    status: pickStatuses(status, MISSION_STATUS),
    assigneeUserId: assignee,
    assigneeRole: filters.assigneeRole,
    ...toDueRange(dateFrom, dateTo),
    limit: perPage,
    offset: (page - 1) * perPage
  };

  const assignmentsQuery = useQuery(missionAssignmentsQueryOptions(params));

  if (assignmentsQuery.isError) {
    return (
      <ListError
        title='Không thể tải danh sách nhiệm vụ'
        onRetry={() => assignmentsQuery.refetch()}
      />
    );
  }

  return (
    <MissionAssignmentTableContent
      data={assignmentsQuery.data ?? EMPTY_RESPONSE}
      isLoading={assignmentsQuery.isPending}
      filters={filters}
      onFiltersChange={handleFiltersChange}
      assigneeOptions={assigneeOptions}
    />
  );
}

interface MissionAssignmentTableContentProps {
  data: MissionAssignmentListResponse;
  isLoading: boolean;
  filters: MissionToolbarFilters;
  onFiltersChange: (filters: MissionToolbarFilters) => void;
  assigneeOptions: AssigneeOption[];
}

function MissionAssignmentTableContent({
  data,
  isLoading,
  filters,
  onFiltersChange,
  assigneeOptions
}: MissionAssignmentTableContentProps) {
  const { expandedId, toggle } = useExpandedRow(data.items.map((item) => item.id));

  const columns = useMemo(() => getMissionAssignmentColumns(), []);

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
        // Dùng chung panel và API chi tiết nhiệm vụ với tab "Theo nhiệm vụ"
        expandedId === row.original.id ? (
          <MissionDetailPanel missionId={row.original.taskId} />
        ) : null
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
