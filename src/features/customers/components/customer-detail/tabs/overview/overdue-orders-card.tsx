import { useQuery } from '@tanstack/react-query';
import { DetailListSkeleton, DetailSection } from '@/components/detail/detail-panel';
import { customerOverdueInvoicesOptions } from '../../../../api/queries';
import { formatDebtAmount } from '../../../../utils';
import { formatDate } from '@/shared/utils';

export function OverdueOrdersCard({ customerId }: { customerId: string }) {
  const { data, isPending, isError } = useQuery(customerOverdueInvoicesOptions(customerId));
  const items = data?.items ?? [];

  return (
    <DetailSection title={`Đơn quá hạn thanh toán${data ? ` (${data.meta.total})` : ''}`}>
      <div>
        {isPending ? (
          <DetailListSkeleton withTrailing />
        ) : isError || items.length === 0 ? (
          <div className='text-muted-foreground flex min-h-[80px] items-center justify-center rounded-lg border border-dashed text-xs'>
            {isError ? 'Không tải được danh sách đơn.' : 'Không có đơn quá hạn.'}
          </div>
        ) : (
          <ul className='flex flex-col divide-y'>
            {items.map((invoice) => {
              const meta = [
                invoice.dueAt ? `Hạn ${formatDate(invoice.dueAt)}` : null,
                invoice.daysOverdue > 0 ? `quá ${invoice.daysOverdue} ngày` : 'mới quá hạn'
              ]
                .filter(Boolean)
                .join(' · ');

              return (
                <li key={invoice.posInvoiceId} className='flex flex-col gap-0.5 py-2 first:pt-0'>
                  <div className='flex items-center justify-between gap-2'>
                    {invoice.code && <span className='text-sm font-medium'>{invoice.code}</span>}
                    <span className='ml-auto text-sm font-bold text-destructive'>
                      {formatDebtAmount(invoice.remainingDebt)}
                    </span>
                  </div>
                  <span className='text-muted-foreground text-xs'>{meta}</span>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </DetailSection>
  );
}
