import type { ColumnDef } from '@tanstack/react-table';
import { Icons } from '@/components/icons';
import { ImageThumb } from '@/components/ui/image-stack';
import { DataTableColumnHeader } from '@/components/ui/table/data-table-column-header';
import { MISSION_STATUS } from '@/constants';
import { UserAvatar } from '@/features/users/components/user-avatar';
import { formatDateTime } from '@/shared/utils';
import type { MissionAssignment } from '../../api/types';
import { MISSION_USER_ROLE_LABEL } from '../../constants';
import { getAssignmentPhotos } from '../../utils';
import { MissionStatusBadge } from '../ui/mission-status-badge';

// Kết quả hiển thị của một người nhận: ghi chú khi hoàn thành, lý do + nội dung khi giải trình
function getResultText(assignment: MissionAssignment): string {
  if (assignment.status === MISSION_STATUS.FAILED) {
    const { reasonName, content } = assignment.explanation ?? {};
    return [reasonName, content].filter(Boolean).join(': ');
  }
  return assignment.result?.note ?? '';
}

export function getMissionDetailColumns(): ColumnDef<MissionAssignment>[] {
  return [
    {
      id: 'recipient',
      enableSorting: false,
      accessorFn: (row) => row.assignee.fullName,
      header: ({ column }) => <DataTableColumnHeader column={column} title='Nhân viên' />,
      cell: ({ row }) => (
        <div className='flex min-w-[200px] items-center gap-3'>
          {/* Không có ảnh: avatar luôn là chữ viết tắt của tên */}
          <UserAvatar
            user={{ fullName: row.original.assignee.fullName }}
            className='size-10'
            fallbackClassName='text-sm font-semibold'
          />
          <div className='flex flex-col gap-0.5'>
            <span className='text-foreground font-normal'>{row.original.assignee.fullName}</span>
            <span className='text-muted-foreground'>
              {MISSION_USER_ROLE_LABEL[row.original.assignee.role]}
            </span>
          </div>
        </div>
      )
    },
    {
      id: 'status',
      enableSorting: false,
      accessorKey: 'status',
      header: ({ column }) => <DataTableColumnHeader column={column} title='Trạng thái' />,
      cell: ({ row }) => (
        <div className='flex min-w-[140px] flex-col justify-center'>
          <MissionStatusBadge status={row.original.status} />
        </div>
      )
    },
    {
      id: 'date',
      enableSorting: false,
      accessorFn: (row) => row.result?.completedAt ?? row.explanation?.explainedAt ?? null,
      // Lúc hoàn thành, hoặc lúc giải trình khi không hoàn thành
      header: ({ column }) => <DataTableColumnHeader column={column} title='Cập nhật lúc' />,
      cell: ({ row }) => (
        <div className='flex min-w-[150px] flex-col justify-center'>
          {formatDateTime(
            row.original.result?.completedAt ?? row.original.explanation?.explainedAt
          )}
        </div>
      )
    },
    {
      id: 'photos',
      enableSorting: false,
      accessorFn: (row) => getAssignmentPhotos(row).length,
      header: ({ column }) => <DataTableColumnHeader column={column} title='Ảnh' />,
      cell: ({ row }) => {
        const photos = getAssignmentPhotos(row.original);
        return (
          <div className='flex min-w-[80px] flex-col justify-center'>
            {photos.length ? (
              <ImageThumb
                images={photos.map((photo) => ({ id: String(photo.mediaId), url: photo.url }))}
                title={`Ảnh của ${row.original.assignee.fullName}`}
              />
            ) : (
              '—'
            )}
          </div>
        );
      }
    },
    {
      id: 'note',
      enableSorting: false,
      accessorFn: getResultText,
      header: ({ column }) => <DataTableColumnHeader column={column} title='Kết quả' />,
      cell: ({ row }) => {
        const text = getResultText(row.original);
        return (
          <div className='flex max-w-[420px] min-w-[240px] flex-col justify-center'>
            {/* Dài thì xuống hàng, quá 2 dòng thì cắt (rê chuột xem đủ) */}
            <span className='line-clamp-2 break-words whitespace-normal' title={text || undefined}>
              {text || '—'}
            </span>
          </div>
        );
      }
    },
    {
      id: 'open',
      enableSorting: false,
      header: () => null,
      // Báo dòng bấm được để xem kết quả / giải trình; chưa làm thì không có gì để xem
      cell: ({ row }) =>
        row.original.status === MISSION_STATUS.TODO ? null : (
          <Icons.chevronRight className='text-muted-foreground size-4' aria-hidden='true' />
        )
    }
  ];
}
