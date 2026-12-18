import { useMemo } from 'react';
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
import { salesRouteByIdOptions } from '../../api/queries';
import { formatRouteDate } from '../../utils';
import { END_KIND_LABEL, SaleRouteDetailMetrics } from '../sale-route-detail-metrics';
import { StopsTable } from '../stops-table';

interface SaleRouteDetailPanelProps {
  routeId: string;
}

// Chi tiết tuyến đi, mở ngay dưới dòng của bảng tuyến.
// Tên tuyến, sale và trạng thái đã có trên dòng nên không lặp lại
export function SaleRouteDetailPanel({ routeId }: SaleRouteDetailPanelProps) {
  const { data: route, isPending, isError, refetch } = useQuery(salesRouteByIdOptions(routeId));

  const stops = useMemo(() => (Array.isArray(route?.stops) ? route.stops : []), [route?.stops]);

  if (isPending) return <DetailPanelSkeleton fieldCount={3} />;

  if (isError || !route) {
    return (
      <DetailPanelError
        message={`Không tìm thấy thông tin tuyến đi #${routeId}`}
        onRetry={() => refetch()}
      />
    );
  }

  const endLabel = route.endKind
    ? `${END_KIND_LABEL[route.endKind]}${route.endedAt ? ` lúc ${formatDateTime(route.endedAt)}` : ''}`
    : null;

  return (
    <DetailPanel>
      <DetailPanelBody>
        <DetailTabs
          aria-label='Chi tiết tuyến đi'
          tabs={[
            {
              value: 'info',
              label: 'Thông tin',
              content: (
                <DetailInfoLayout>
                  <DetailSection title='Thông tin'>
                    <DetailInfoList>
                      <DetailInfoRow label='Ngày chạy'>
                        {formatRouteDate(route.routeDate)}
                      </DetailInfoRow>
                      <DetailInfoRow label='Bắt đầu lúc'>
                        {route.startedAt ? formatDateTime(route.startedAt) : null}
                      </DetailInfoRow>
                      <DetailInfoRow label='Kết thúc'>{endLabel}</DetailInfoRow>
                    </DetailInfoList>
                  </DetailSection>
                  <SaleRouteDetailMetrics route={route} />
                </DetailInfoLayout>
              )
            },
            {
              value: 'stops',
              label: `Điểm ghé (${stops.length})`,
              content: (
                <StopsTable
                  stops={stops}
                  saleName={route.sale?.fullName}
                  routeDate={route.routeDate}
                />
              )
            }
          ]}
        />
      </DetailPanelBody>
    </DetailPanel>
  );
}
