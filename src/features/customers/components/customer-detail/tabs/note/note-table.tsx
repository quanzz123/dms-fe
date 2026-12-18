import { useMemo } from 'react';
import { getCoreRowModel, useReactTable, type PaginationState } from '@tanstack/react-table';
import { DataTable } from '@/components/ui/table/data-table';
import type { CustomerNote, CustomerNotesResponse } from '../../../../api/types';
import { getCustomerNoteColumns } from './columns';

interface NoteTableProps {
  data: CustomerNotesResponse;
  isLoading?: boolean;
  pagination: PaginationState;
  onPaginationChange: React.Dispatch<React.SetStateAction<PaginationState>>;
  onTogglePinned: (note: CustomerNote) => void;
  onToggleHidden: (note: CustomerNote) => void;
}

export function NoteTable({
  data,
  isLoading = false,
  pagination,
  onPaginationChange,
  onTogglePinned,
  onToggleHidden
}: NoteTableProps) {
  const columns = useMemo(
    () => getCustomerNoteColumns({ onTogglePinned, onToggleHidden }),
    [onTogglePinned, onToggleHidden]
  );

  // Note bị ẩn xuống cuối danh sách (sort ổn định nên giữ nguyên thứ tự còn lại của API)
  const items = useMemo(
    () => [...data.items].sort((a, b) => Number(a.isHidden) - Number(b.isHidden)),
    [data.items]
  );

  const table = useReactTable({
    data: items,
    columns,
    pageCount: Math.max(1, Math.ceil(data.meta.total / Math.max(1, data.meta.limit))),
    initialState: { columnPinning: { right: ['actions'] } },
    state: { pagination },
    onPaginationChange,
    manualPagination: true,
    getRowId: (note) => String(note.id),
    getCoreRowModel: getCoreRowModel()
  });

  return <DataTable table={table} totalRows={data.meta.total} isLoading={isLoading} fitContent />;
}
