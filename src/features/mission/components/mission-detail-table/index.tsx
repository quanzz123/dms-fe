import { useMemo, useState } from 'react';
import { getCoreRowModel, useReactTable } from '@tanstack/react-table';
import { MISSION_STATUS } from '@/constants';
import { DataTable } from '@/components/ui/table/data-table';
import type { MissionAssignment, MissionDetail } from '../../api/types';
import { MissionExplanationDialog } from '../mission-explanation-dialog';
import { getMissionDetailColumns } from './columns';

interface MissionDetailTableProps {
  assignments: MissionAssignment[];
  mission: Pick<MissionDetail, 'title' | 'content' | 'createdBy'>;
}

// Bảng người nhận trong chi tiết nhiệm vụ; danh sách đầy đủ nên không phân trang
export function MissionDetailTable({ assignments, mission }: MissionDetailTableProps) {
  const [explanationOf, setExplanationOf] = useState<MissionAssignment | null>(null);

  // Chỉ người đã có trạng thái khác "chưa làm" mới xem được giải trình, nên chuyển qua lại trong nhóm này
  const viewable = useMemo(
    () => assignments.filter((assignment) => assignment.status !== MISSION_STATUS.TODO),
    [assignments]
  );
  const selectedIndex = explanationOf
    ? viewable.findIndex((assignment) => assignment.id === explanationOf.id)
    : -1;
  const handleNavigate = (step: -1 | 1) => {
    const target = viewable[selectedIndex + step];
    if (selectedIndex >= 0 && target) setExplanationOf(target);
  };

  const columns = useMemo(() => getMissionDetailColumns(), []);

  const table = useReactTable({
    data: assignments,
    columns,
    getRowId: (assignment) => String(assignment.id),
    getCoreRowModel: getCoreRowModel()
  });

  return (
    <>
      <DataTable
        table={table}
        fitContent
        hidePagination
        // Bấm vào bất kỳ cell nào của dòng để mở giải trình; trạng thái chưa làm thì bỏ qua
        onRowClick={(row) => {
          if (row.original.status !== MISSION_STATUS.TODO) setExplanationOf(row.original);
        }}
      />
      <MissionExplanationDialog
        assignment={explanationOf}
        mission={mission}
        open={!!explanationOf}
        onOpenChange={(open) => !open && setExplanationOf(null)}
        position={selectedIndex + 1}
        total={viewable.length}
        onPrevious={() => handleNavigate(-1)}
        onNext={() => handleNavigate(1)}
      />
    </>
  );
}
