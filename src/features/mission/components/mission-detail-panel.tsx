import { useQuery } from '@tanstack/react-query';
import {
  DetailInfoCell,
  DetailInfoGrid,
  DetailInfoLayout,
  DetailPanel,
  DetailPanelBody,
  DetailPanelError,
  DetailPanelSkeleton,
  DetailSection,
  DetailTabs
} from '@/components/detail/detail-panel';
import { formatDateTime } from '@/shared/utils';
import { missionQueryOptions } from '../api/queries';
import { MissionDetailTable } from './mission-detail-table';
import { MissionDetailMetrics } from './ui/mission-detail-metrics';

interface MissionDetailPanelProps {
  missionId: number;
}

// Chi tiết nhiệm vụ, mở ngay dưới dòng của bảng; trạng thái đã có trên dòng nên panel không lặp lại
export function MissionDetailPanel({ missionId }: MissionDetailPanelProps) {
  const { data: mission, isPending, isError, refetch } = useQuery(missionQueryOptions(missionId));

  if (isPending) return <DetailPanelSkeleton fieldCount={4} />;

  if (isError || !mission) {
    return (
      <DetailPanelError
        message={`Không thể tải nhiệm vụ #${missionId}`}
        onRetry={() => refetch()}
      />
    );
  }

  return (
    <DetailPanel>
      <DetailPanelBody>
        <DetailTabs
          aria-label='Chi tiết nhiệm vụ'
          tabs={[
            {
              value: 'info',
              label: 'Thông tin',
              content: (
                <DetailInfoLayout>
                  <DetailSection>
                    <DetailInfoGrid className='sm:grid-cols-4'>
                      <DetailInfoCell label='Hạn'>{formatDateTime(mission.dueAt)}</DetailInfoCell>
                      <DetailInfoCell label='Giao cho'>
                        {`${mission.assigneeCount ?? 0} người`}
                      </DetailInfoCell>
                      <DetailInfoCell label='Giao bởi'>{mission.createdBy?.fullName}</DetailInfoCell>
                      <DetailInfoCell label='Tạo lúc'>
                        {formatDateTime(mission.createdAt)}
                      </DetailInfoCell>
                    </DetailInfoGrid>
                    <dl>
                      <DetailInfoCell label='Nội dung'>
                        <span className='leading-relaxed whitespace-pre-wrap'>
                          {mission.content}
                        </span>
                      </DetailInfoCell>
                    </dl>
                    {/* Đã có người hoàn thành thì không huỷ được nhiệm vụ */}
                    {mission.progress.done > 0 && (
                      <p className='text-muted-foreground text-sm'>
                        Đã có người hoàn thành nên không huỷ được nhiệm vụ. Muốn bỏ người chưa làm
                        ra khỏi nhiệm vụ, dùng Sửa.
                      </p>
                    )}
                  </DetailSection>
                  <MissionDetailMetrics counts={mission.counts} />
                </DetailInfoLayout>
              )
            },
            {
              value: 'assignees',
              label: `Người nhận (${mission.assignments.length})`,
              content: <MissionDetailTable assignments={mission.assignments} mission={mission} />
            }
          ]}
        />
      </DetailPanelBody>
    </DetailPanel>
  );
}
