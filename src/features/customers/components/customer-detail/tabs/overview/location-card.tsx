import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { DetailListSkeleton, DetailSection } from '@/components/detail/detail-panel';
import { Icons } from '@/components/icons';
import type { CustomerLocation } from '../../../../api/types';
import { customerLocationHistoryOptions } from '../../../../api/queries';
import { CUSTOMER_LOCATION_ACTION_LABEL } from '../../../../constants';
import { formatDateTime } from '@/shared/utils';

const MAP_EMBED_ZOOM = 16;

function getEmbedMapUrl({ latitude, longitude }: CustomerLocation) {
  return `https://www.google.com/maps?q=${latitude},${longitude}&z=${MAP_EMBED_ZOOM}&output=embed`;
}

// Lịch sử toạ độ: nằm ở cột trái tab Thông tin, dưới các dòng thông tin
export function LocationHistory({ customerId }: { customerId: string }) {
  const { data, isPending, isError } = useQuery(customerLocationHistoryOptions(customerId));
  const items = data?.items ?? [];

  return (
    <DetailSection title='Lịch sử toạ độ'>
      {isPending ? (
        <DetailListSkeleton />
      ) : isError || items.length === 0 ? (
        <p className='text-muted-foreground text-sm'>
          {isError ? 'Không tải được lịch sử.' : 'Chưa có lịch sử.'}
        </p>
      ) : (
        <ul className='flex max-w-2xl flex-col divide-y'>
          {items.map((item) => {
            const meta = [formatDateTime(item.occurredAt), item.changedBy?.fullName]
              .filter(Boolean)
              .join(' · ');

            return (
              <li key={item.id} className='flex flex-col gap-0.5 py-2 first:pt-0'>
                <span className='text-sm font-medium'>
                  {CUSTOMER_LOCATION_ACTION_LABEL[item.action]}
                </span>
                {meta && <span className='text-muted-foreground text-xs'>{meta}</span>}
              </li>
            );
          })}
        </ul>
      )}
    </DetailSection>
  );
}

// Bản đồ vị trí + nút mở Google Maps: cột phải tab Thông tin
export function LocationMap({ location }: { location?: CustomerLocation | null }) {
  return (
    <DetailSection title='Bản đồ'>
      <div className='bg-muted text-muted-foreground flex aspect-video w-full items-center justify-center overflow-hidden rounded-lg'>
        {location ? (
          <iframe
            title='Bản đồ vị trí khách hàng'
            src={getEmbedMapUrl(location)}
            className='size-full border-0'
            loading='lazy'
            referrerPolicy='no-referrer-when-downgrade'
            allowFullScreen
          />
        ) : (
          <Icons.mapPin className='size-6' />
        )}
      </div>
      <Button
        type='button'
        variant='outline'
        className='w-full'
        disabled={!location}
        asChild={Boolean(location)}
      >
        {location ? (
          <a href={location.mapUrl} target='_blank' rel='noreferrer'>
            <Icons.mapPin />
            Google Maps
          </a>
        ) : (
          <>
            <Icons.mapPin />
            Google Maps
          </>
        )}
      </Button>
    </DetailSection>
  );
}
