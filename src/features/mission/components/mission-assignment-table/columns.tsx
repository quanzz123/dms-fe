import type { ColumnDef } from '@tanstack/react-table';
import { ImageThumb } from '@/components/ui/image-stack';
import { DataTableColumnHeader } from '@/components/ui/table/data-table-column-header';
import { UserAvatar } from '@/features/users/components/user-avatar';
import { cn } from '@/lib/utils';
import { formatDateTime } from '@/shared/utils';
import type { MissionAssignment } from '../../api/types';
import { MISSION_USER_ROLE_LABEL } from '../../constants';
import { getAssignmentPhotos } from '../../utils';
import { MissionStatusBadge } from '../ui/mission-status-badge';

export function getMissionAssignmentColumns(): ColumnDef<MissionAssignment>[] {
  return [
    {
      id: 'user',
      enableSorting: false,
      accessorFn: (row) => row.assignee.fullName,
      header: ({ column }) => <DataTableColumnHeader column={column} title='Nhân viên' />,
      cell: ({ row }) => (
        <div
          className={cn(
            'flex flex-col justify-center',
            'min-w-[220px] flex-row items-center justify-start gap-3'
          )}
        >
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
      id: 'mission',
      enableSorting: false,
      accessorKey: 'title',
      header: ({ column }) => <DataTableColumnHeader column={column} title='Nhiệm vụ' />,
      cell: ({ row }) => (
        <div
          className={cn(
            'flex flex-col justify-center',
            'flex max-w-[360px] min-w-[260px] flex-col gap-0.5'
          )}
        >
          {/* Dài thì xuống hàng, quá 2 dòng thì cắt và hiện "..." (rê chuột xem đủ) */}
          <span
            className='text-foreground line-clamp-2 font-normal break-words whitespace-normal'
            title={row.original.title}
          >
            {row.original.title}
          </span>
        </div>
      )
    },
    {
      id: 'deadline',
      enableSorting: false,
      accessorKey: 'dueAt',
      header: ({ column }) => <DataTableColumnHeader column={column} title='Hạn' />,
      cell: ({ row }) => (
        <div className={cn('flex flex-col justify-center', 'min-w-[150px]')}>
          {formatDateTime(row.original.dueAt)}
        </div>
      )
    },
    {
      id: 'status',
      enableSorting: false,
      accessorKey: 'status',
      header: ({ column }) => <DataTableColumnHeader column={column} title='Trạng thái' />,
      cell: ({ row }) => (
        <div className={cn('flex flex-col justify-center', 'min-w-[140px]')}>
          <MissionStatusBadge status={row.original.status} />
        </div>
      )
    },
    {
      id: 'result',
      enableSorting: false,
      accessorFn: (row) => row.result?.note ?? row.explanation?.content ?? '',
      header: ({ column }) => <DataTableColumnHeader column={column} title='Kết quả' />,
      cell: ({ row }) => (
        <div className={cn('flex flex-col justify-center', 'min-w-[220px] whitespace-pre-wrap')}>
          {row.original.result?.note || row.original.explanation?.content || '—'}
        </div>
      )
    },
    {
      id: 'photos',
      enableSorting: false,
      accessorFn: (row) => getAssignmentPhotos(row).length,
      header: ({ column }) => <DataTableColumnHeader column={column} title='Hình ảnh' />,
      cell: ({ row }) => (
        <div className={cn('flex flex-col justify-center', 'min-w-[120px]')}>
          <ImageThumb
            images={getAssignmentPhotos(row.original).map((photo) => ({
              id: String(photo.mediaId),
              url: photo.url
            }))}
            title={`Ảnh của ${row.original.assignee.fullName}`}
          />
        </div>
      )
    }
  ];
}
