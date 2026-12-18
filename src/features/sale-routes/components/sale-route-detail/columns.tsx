import { Link } from '@tanstack/react-router';
import type { ColumnDef } from '@tanstack/react-table';
import { Icons } from '@/components/icons';
import { DataTableColumnHeader } from '@/components/ui/table/data-table-column-header';
import { cn } from '@/lib/utils';
import type { SaleRouteStop } from '../../api/types';
import { getShortAddress } from '../../utils';
import { RouteStopOrders } from '../route-stop-orders';
import { VisitStatusBadge } from '../visit-status-badge';
import { ImageThumb } from '@/components/ui/image-stack';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { ReviewRatingBadge } from '@/components/review-rating-badge';
import { formatTime } from '@/shared/utils';

const EMPTY = <span className='text-muted-foreground'>—</span>;

// `maxAccuracyM`: ngưỡng sai số GPS (mét) lấy từ cấu hình vận hành của backend.
// Sai số lớn hơn ngưỡng thì cảnh báo "Bản đồ chưa đúng"; chưa có ngưỡng thì không cảnh báo
export function getRouteStopColumns(maxAccuracyM?: number): ColumnDef<SaleRouteStop>[] {
  return [
    {
      accessorKey: 'position',
      // 72px = min-w-12 + đệm px-3 hai bên, khớp vị trí dính của cột Khách ghim ngay sau
      size: 72,
      meta: { pinned: 'left' },
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='#' className={cn('min-w-12 text-center')} />
      ),
      enableSorting: false,
      cell: ({ row }) => (
        <div
          className={cn(
            'flex flex-col justify-center',
            'min-w-12 items-center font-medium text-muted-foreground'
          )}
        >
          {String(row.original.position).padStart(2, '0')}
        </div>
      )
    },
    {
      id: 'customer',
      meta: { pinned: 'left' },
      header: ({ column }) => <DataTableColumnHeader column={column} title='Khách' />,
      enableSorting: false,
      cell: ({ row }) => {
        const customer = row.original.customer;
        return (
          // Ảnh check-in đứng trước tên khách, thay cho cột ảnh riêng
          <div className='flex max-w-[370px] min-w-[270px] items-center gap-3'>
            <ImageThumb
              images={(row.original.visit?.photos ?? []).map((photo) => ({
                id: String(photo.mediaId),
                url: photo.url
              }))}
              title={customer?.fullName ?? 'Ảnh check-in'}
            />
            <div className='flex min-w-0 flex-col justify-center'>
              <div className='truncate font-medium text-foreground'>
                {customer?.fullName ? (
                  // Mở trang khách hàng với chi tiết khách này mở sẵn
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Link
                        to='/customers'
                        search={{
                          search: customer.code || undefined,
                          expanded: row.original.posCustomerId
                        }}
                        className='hover:text-primary hover:underline'
                      >
                        {customer.fullName}
                      </Link>
                    </TooltipTrigger>
                    <TooltipContent>Xem chi tiết khách hàng</TooltipContent>
                  </Tooltip>
                ) : (
                  '—'
                )}
              </div>
              <div
                className='mt-0.5 truncate text-muted-foreground'
                title={customer?.fullAddress ?? undefined}
              >
                {getShortAddress(customer?.fullAddress) || '—'}
              </div>
            </div>
          </div>
        );
      }
    },
    {
      accessorKey: 'status',
      header: ({ column }) => <DataTableColumnHeader column={column} title='Trạng thái' />,
      enableSorting: false,
      cell: ({ row }) => {
        const { status, reason, reasonPending } = row.original;
        return (
          <div className={cn('flex flex-col justify-center', 'min-w-[150px] gap-1')}>
            <VisitStatusBadge status={status} />
            {reason && <div className='text-muted-foreground'>{reason.name}</div>}
            {reasonPending && <div className='text-amber-800'>Chưa có lý do</div>}
          </div>
        );
      }
    },
    {
      id: 'visitTime',
      header: ({ column }) => <DataTableColumnHeader column={column} title='Vào → ra' />,
      enableSorting: false,
      cell: ({ row }) => {
        const visit = row.original.visit;
        if (!visit)
          return <div className={cn('flex flex-col justify-center', 'min-w-[100px]')}>{EMPTY}</div>;
        return (
          <div
            className={cn(
              'flex flex-col justify-center',
              'min-w-[100px] text-foreground tabular-nums'
            )}
          >
            {formatTime(visit.checkInAt)} → {formatTime(visit.checkOutAt)}
          </div>
        );
      }
    },
    {
      id: 'location',
      header: ({ column }) => <DataTableColumnHeader column={column} title='Vị trí checkin' />,
      enableSorting: false,
      cell: ({ row }) => {
        const visit = row.original.visit;
        if (!visit)
          return <div className={cn('flex flex-col justify-center', 'min-w-[140px]')}>{EMPTY}</div>;
        const { accuracyM } = visit.checkIn;
        return (
          <div className={cn('flex flex-col justify-center', 'min-w-[140px] gap-0.5')}>
            <div className='tabular-nums text-foreground'>{Math.round(visit.distanceM)}m</div>
            {accuracyM != null && (
              <div className='text-muted-foreground'>sai số ±{Math.round(accuracyM)}m</div>
            )}
            {accuracyM != null && maxAccuracyM != null && accuracyM > maxAccuracyM && (
              <div className='text-amber-700'>Bản đồ chưa đúng</div>
            )}
            <a
              href={visit.checkIn.mapUrl}
              target='_blank'
              rel='noopener noreferrer'
              className='inline-flex w-fit items-center gap-1 font-medium text-primary hover:underline'
            >
              <Icons.mapPin className='size-3.5' />
              Xem Google Maps
            </a>
          </div>
        );
      }
    },
    {
      id: 'orders',
      header: ({ column }) => <DataTableColumnHeader column={column} title='Đơn' />,
      enableSorting: false,
      cell: ({ row }) => <RouteStopOrders orders={row.original.orders} />
    },
    {
      id: 'evaluate',
      header: ({ column }) => <DataTableColumnHeader column={column} title='Đánh giá' />,
      enableSorting: false,
      cell: ({ row }) => (
        <div className={cn('flex flex-col justify-center', 'min-w-[120px]')}>
          <ReviewRatingBadge rating={row.original.visit?.review?.rating} />
        </div>
      )
    }
  ];
}
