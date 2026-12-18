import { Link } from '@tanstack/react-router';
import { DetailSection } from '@/components/detail/detail-panel';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { FIRST_PAGE } from '@/features/overview/utils';
import { ReturnKindBadge } from '@/features/return-warranty/components/return-kind-badge';
import { ReturnStatusBadge } from '@/features/return-warranty/components/return-status-badge';
import type { DeliveryDetail } from '../../api/types';

interface ReturnRequestsCardProps {
  delivery: DeliveryDetail;
}

export function ReturnRequestsCard({ delivery }: ReturnRequestsCardProps) {
  const requests = delivery.returnRequests ?? [];

  return (
    <DetailSection>
      {requests.length ? (
        <div className='space-y-3'>
          {requests.map((request) => (
            <div key={request.id} className='space-y-2 rounded-lg border p-3'>
              <div className='flex items-center justify-between gap-2'>
                <div className='flex min-w-0 items-center gap-2'>
                  <span className='text-sm font-semibold text-foreground'>{request.code}</span>
                  <ReturnKindBadge className='text-xs' kind={request.type} />
                </div>
                <ReturnStatusBadge className='shrink-0 font-normal' status={request.status} />
              </div>
              <p className='text-sm break-words text-muted-foreground'>
                {request.order && request.order.code !== delivery.code && (
                  <>
                    Đơn gốc:{' '}
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Link
                          to='/delivery'
                          search={{
                            ...FIRST_PAGE,
                            search: request.order.code,
                            expanded: request.order.posInvoiceId
                          }}
                          className='font-mono text-primary hover:underline'
                        >
                          {request.order.code}
                        </Link>
                      </TooltipTrigger>
                      <TooltipContent>Xem chi tiết đơn hàng</TooltipContent>
                    </Tooltip>
                    {request.content && ' · '}
                  </>
                )}
                {request.content}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <p className='text-sm text-muted-foreground'>Không có yêu cầu trả bảo hành</p>
      )}
    </DetailSection>
  );
}
