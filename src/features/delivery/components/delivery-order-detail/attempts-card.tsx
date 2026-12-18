import { useMemo } from 'react';
import { getCoreRowModel, useReactTable, type ColumnDef } from '@tanstack/react-table';
import { ImageThumb } from '@/components/ui/image-stack';
import { DataTable } from '@/components/ui/table/data-table';
import { DELIVERY_STATUS } from '@/constants';
import { formatDate, formatTime } from '@/shared/utils';
import type { DeliveryAttempt, DeliveryDetail } from '../../api/types';
import { getDeliveryStatusConfig } from '../../utils';
import { DeliveryStatusBadge } from '../status-badges';

interface AttemptsCardProps {
  delivery: DeliveryDetail;
}

// `result` từ API là chuỗi tự do; chỉ hiển thị badge khi khớp một trạng thái giao đã biết
function getAttemptStatus(attempt: DeliveryAttempt) {
  return Object.values(DELIVERY_STATUS).find((value) => value === attempt.result);
}

// Vị trí khi đã giao, lý do khi thất bại, còn lại là kết quả
function getAttemptDetail(attempt: DeliveryAttempt): string {
  const status = getAttemptStatus(attempt);
  if (status === DELIVERY_STATUS.DELIVERED) {
    return attempt.distanceM ? `Cách khách ${attempt.distanceM} m` : '—';
  }
  if (attempt.reason) return attempt.reason.name;
  return status ? getDeliveryStatusConfig(status).label : 'Chưa có';
}

// Cùng bảng dùng chung với các bảng con khác trong panel; ảnh của lần giao đứng trước số lần
const attemptColumns: ColumnDef<DeliveryAttempt>[] = [
  {
    id: 'attempt',
    header: 'Lần giao',
    cell: ({ row }) => (
      <div className='flex min-w-[120px] items-center gap-3'>
        <ImageThumb
          // Bỏ phần tử rỗng để một ảnh lỗi không làm vỡ cả dòng
          images={(row.original.photos ?? []).filter(Boolean).map((photo) => ({
            id: String(photo.mediaId),
            url: photo.url
          }))}
          title={`Ảnh lần giao ${row.original.attemptNo}`}
        />
        <span className='font-medium'>Lần {row.original.attemptNo}</span>
      </div>
    )
  },
  {
    id: 'result',
    header: 'Kết quả',
    cell: ({ row }) => {
      const status = getAttemptStatus(row.original);
      return status ? (
        <DeliveryStatusBadge status={status} />
      ) : (
        <span className='text-muted-foreground'>{row.original.result}</span>
      );
    }
  },
  {
    id: 'driver',
    header: 'Người giao',
    cell: ({ row }) => row.original.driver?.fullName ?? '—'
  },
  {
    id: 'detail',
    header: 'Vị trí / lý do',
    cell: ({ row }) => (
      <div className='max-w-[240px] min-w-[140px] whitespace-normal'>
        {getAttemptDetail(row.original)}
      </div>
    )
  },
  {
    id: 'note',
    header: 'Ghi chú',
    cell: ({ row }) => (
      <div className='max-w-[280px] min-w-[160px] whitespace-pre-line'>
        {row.original.note || '—'}
      </div>
    )
  },
  {
    id: 'doneAt',
    header: 'Thời gian',
    cell: ({ row }) => (
      <span className='tabular-nums'>
        {`${formatTime(row.original.doneAt)} · ${formatDate(row.original.doneAt)}`}
      </span>
    )
  }
];

export function AttemptsCard({ delivery }: AttemptsCardProps) {
  // Giữ cùng mảng giữa các lần render để bảng không tính lại dòng
  const attempts = useMemo(
    // oxlint-disable-next-line unicorn/no-array-sort -- sắp xếp trên bản sao; lib TS chưa có toSorted
    () => [...(delivery.attempts ?? [])].sort((a, b) => b.attemptNo - a.attemptNo),
    [delivery.attempts]
  );

  const table = useReactTable({
    data: attempts,
    columns: attemptColumns,
    getRowId: (attempt) => String(attempt.id),
    getCoreRowModel: getCoreRowModel()
  });

  return (
    // Không đặt tiêu đề: tên tab "Lịch sử giao" và số lần giao đã nói rõ.
    // Chưa có lần giao thì vẫn hiện bảng (tiêu đề cột + một dòng thông báo), giống các bảng trống khác
    <DataTable table={table} fitContent hidePagination emptyMessage='Chưa có lần giao nào' />
  );
}
