import { useQuery } from '@tanstack/react-query';
import {
  DetailInfoLayout,
  DetailPanel,
  DetailPanelBody,
  DetailPanelError,
  DetailPanelSkeleton,
  DetailTabs
} from '@/components/detail/detail-panel';
import { deliveryDetailQueryOptions } from '../../api/queries';
import { AttemptsCard } from './attempts-card';
import { InfoCard, OpenOnPosButton } from './info-card';
import { ItemsCard } from './items-card';
import { MarkDeliveredButton } from './mark-delivered-button';
import { ReturnRequestsCard } from './return-requests-card';

interface DeliveryOrderDetailPanelProps {
  posInvoiceId: number;
}

// Chi tiết đơn giao, mở ngay dưới dòng của bảng giao hàng
export function DeliveryOrderDetailPanel({ posInvoiceId }: DeliveryOrderDetailPanelProps) {
  const isInvalidId = !Number.isInteger(posInvoiceId);
  const {
    data: delivery,
    isPending,
    refetch
  } = useQuery({ ...deliveryDetailQueryOptions(posInvoiceId), enabled: !isInvalidId });

  if (isPending && !isInvalidId) return <DetailPanelSkeleton fieldCount={6} />;

  // Chỉ hiện khung lỗi khi chưa có dữ liệu; refetch lỗi thì vẫn giữ dữ liệu cũ đang hiển thị
  if (isInvalidId || !delivery) {
    return (
      <DetailPanelError
        message={`Không tìm thấy thông tin đơn giao hàng #${posInvoiceId}`}
        onRetry={isInvalidId ? undefined : () => refetch()}
      />
    );
  }

  const itemCount = delivery.order?.items?.length ?? 0;
  const attemptCount = delivery.attempts?.length ?? 0;
  const returnCount = delivery.returnRequests?.length ?? 0;

  return (
    <DetailPanel>
      <DetailPanelBody>
        <DetailTabs
          aria-label='Chi tiết đơn giao'
          tabs={[
            {
              value: 'info',
              label: 'Thông tin',
              content: (
                <DetailInfoLayout
                  actions={
                    <>
                      <OpenOnPosButton delivery={delivery} />
                      <MarkDeliveredButton delivery={delivery} />
                    </>
                  }
                >
                  <InfoCard delivery={delivery} />
                </DetailInfoLayout>
              )
            },
            {
              value: 'items',
              label: `Hàng giao (${itemCount})`,
              content: <ItemsCard delivery={delivery} />
            },
            {
              value: 'attempts',
              label: `Lịch sử giao (${attemptCount})`,
              content: <AttemptsCard delivery={delivery} />
            },
            {
              value: 'returns',
              label: `Trả hàng / BH (${returnCount})`,
              hidden: returnCount === 0,
              content: <ReturnRequestsCard delivery={delivery} />
            }
          ]}
        />
      </DetailPanelBody>
    </DetailPanel>
  );
}
