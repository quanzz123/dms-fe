import { useQuery } from '@tanstack/react-query';
import {
  DetailInfoLayout,
  DetailInfoList,
  DetailInfoRow,
  DetailPanel,
  DetailPanelBody,
  DetailPanelError,
  DetailPanelSkeleton,
  DetailSection,
  DetailTabs
} from '@/components/detail/detail-panel';
import { formatDateTime } from '@/shared/utils';
import { customerByIdOptions, customerNotesOptions } from '../../api/queries';
import { NoteTab } from './tabs';
import { CustomerRoutesTable } from './tabs/overview/customer-routes';
import { LocationHistory, LocationMap } from './tabs/overview/location-card';
import { OverdueOrdersCard } from './tabs/overview/overdue-orders-card';
import { RecentVisitsTable } from './tabs/overview/recent-visits';

// Chi tiết khách hàng, mở ngay dưới dòng của bảng khách hàng.
// Tên, mã, địa chỉ, nhóm cam kết đã có trên dòng nên không lặp lại
export function CustomerDetailPanel({ customerId }: { customerId: string }) {
  const { data: customer, isPending, isError } = useQuery(customerByIdOptions(customerId));
  // Chỉ lấy 1 dòng để biết tổng số note hiển thị trên tên tab
  const noteTotal = useQuery(customerNotesOptions(customerId, { limit: 1, offset: 0 })).data?.meta
    .total;

  if (isPending) return <DetailPanelSkeleton fieldCount={1} />;
  if (isError || !customer) {
    return <DetailPanelError message='Không tìm thấy khách hàng hoặc tải dữ liệu thất bại.' />;
  }

  const { location } = customer;

  return (
    <DetailPanel>
      <DetailPanelBody>
        <DetailTabs
          aria-label='Chi tiết khách hàng'
          tabs={[
            {
              value: 'info',
              label: 'Thông tin',
              content: (
                <DetailInfoLayout aside={<LocationMap location={location} />}>
                  <DetailSection title='Thông tin'>
                    <DetailInfoList>
                      <DetailInfoRow label='Số điện thoại'>{customer.phoneNumber}</DetailInfoRow>
                      <DetailInfoRow label='Toạ độ hiện tại'>
                        {location && `${location.latitude}, ${location.longitude}`}
                      </DetailInfoRow>
                      <DetailInfoRow label='Cập nhật toạ độ'>
                        {location && formatDateTime(location.setAt)}
                      </DetailInfoRow>
                    </DetailInfoList>
                  </DetailSection>
                  <LocationHistory customerId={customerId} />
                </DetailInfoLayout>
              )
            },
            {
              value: 'visits',
              label: 'Lượt ghé',
              content: <RecentVisitsTable customerId={customerId} />
            },
            {
              value: 'routes',
              label: 'Tuyến',
              content: <CustomerRoutesTable customerId={customerId} />
            },
            {
              value: 'overdue',
              label: 'Đơn quá hạn',
              content: <OverdueOrdersCard customerId={customerId} />
            },
            {
              value: 'note',
              label: `Note kinh nghiệm${noteTotal !== undefined ? ` (${noteTotal})` : ''}`,
              content: <NoteTab customerId={customerId} />
            }
          ]}
        />
      </DetailPanelBody>
    </DetailPanel>
  );
}
