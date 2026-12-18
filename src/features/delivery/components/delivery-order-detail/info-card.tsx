import { DetailInfoCell, DetailInfoGrid, DetailSection } from '@/components/detail/detail-panel';
import { Link } from '@tanstack/react-router';
import { Icons } from '@/components/icons';
import { STATUS_TONE, StatusBadge } from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { DELIVERY_STATUS } from '@/constants';
import { formatDate, formatTime } from '@/shared/utils';
import type { DeliveryDetail } from '../../api/types';
import { getPosInvoiceUrl } from '../../utils';

interface InfoCardProps {
  delivery: DeliveryDetail;
}

export function InfoCard({ delivery }: InfoCardProps) {
  const customerName = delivery.customer?.name || delivery.customerName;
  const customerLabel =
    [customerName, delivery.customer?.code].filter(Boolean).join(' · ') || 'Khách lẻ';
  const posCustomerId = delivery.customer?.posCustomerId;
  // Chưa giao/đang giao: hiển thị người đang giữ đơn; đã giao/thất bại: hiển thị NV giao
  const isHolding =
    delivery.status === DELIVERY_STATUS.NOT_DELIVERED ||
    delivery.status === DELIVERY_STATUS.DELIVERING;

  return (
    <DetailSection title='Thông tin'>
      <DetailInfoGrid>
        <DetailInfoCell label='Khách'>
          {posCustomerId != null ? (
            // Có mã khách bên POS thì cho mở trang chi tiết khách hàng
            <Tooltip>
              <TooltipTrigger asChild>
                <Link
                  to='/customers'
                  search={{
                    search: delivery.customer?.code || undefined,
                    expanded: posCustomerId
                  }}
                  className='text-primary hover:underline'
                >
                  {customerLabel}
                </Link>
              </TooltipTrigger>
              <TooltipContent>Xem chi tiết khách hàng</TooltipContent>
            </Tooltip>
          ) : (
            customerLabel
          )}
        </DetailInfoCell>
        <DetailInfoCell label='Số điện thoại'>{delivery.customer?.phone}</DetailInfoCell>
        <DetailInfoCell label='Ngày tạo'>
          {delivery.order?.createdAt
            ? `${formatDate(delivery.order.createdAt)} ${formatTime(delivery.order.createdAt)}`
            : null}
        </DetailInfoCell>
        <DetailInfoCell label='Người bán'>{delivery.order?.createdBy}</DetailInfoCell>
        {isHolding ? (
          <DetailInfoCell label='NV đang giữ'>{delivery.holder?.fullName}</DetailInfoCell>
        ) : (
          // Admin xác nhận giao thay thì không còn là nhân viên giao, đổi nhãn thành "Người giao"
          <DetailInfoCell label={delivery.deliveredByAdmin ? 'Người giao' : 'NV giao'}>
            {delivery.driver?.fullName}
          </DetailInfoCell>
        )}
        {/* Đơn giao lại sau lần giao thất bại */}
        {(delivery.redeliveryNo ?? 0) > 0 && (
          <DetailInfoCell label='Giao lại'>Lần {delivery.redeliveryNo}</DetailInfoCell>
        )}
        <DetailInfoCell label='Địa chỉ'>{delivery.deliveryAddress}</DetailInfoCell>
      </DetailInfoGrid>

      {/* Đơn do admin xác nhận đã giao thay cho tài xế: badge nổi bật dưới danh sách */}
      {delivery.deliveredByAdmin && (
        <StatusBadge
          tone={STATUS_TONE.INFO}
          className='gap-1.5 border-blue-200 border-l-4 border-l-blue-500 [&>svg]:size-4'
        >
          <Icons.info aria-hidden='true' />
          <span>
            Đơn do admin
            {delivery.deliveredByAdminUser?.fullName && (
              <span className='font-semibold'> {delivery.deliveredByAdminUser.fullName}</span>
            )}{' '}
            xác nhận đã giao
          </span>
        </StatusBadge>
      )}
    </DetailSection>
  );
}

// Mở hoá đơn trên POS ở tab mới theo mã hoá đơn
export function OpenOnPosButton({ delivery }: InfoCardProps) {
  return (
    <Button variant='outline' asChild>
      <a href={getPosInvoiceUrl(delivery.code)} target='_blank' rel='noopener noreferrer'>
        <Icons.externalLink aria-hidden='true' />
        Mở trên POS
      </a>
    </Button>
  );
}
