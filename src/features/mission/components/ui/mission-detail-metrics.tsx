import { DetailStat } from '@/components/detail/detail-panel';
import { MISSION_STATUS, type MissionStatus } from '@/constants';
import { cn } from '@/lib/utils';
import type { MissionDetail } from '../../api/types';
import { MISSION_STATUS_LABEL } from '../../constants';

// Số liệu hiển thị theo thứ tự này; nhãn quá hạn riêng vì khác nhãn trạng thái chung
const METRICS: { status: MissionStatus; label: string; className: string }[] = [
  {
    status: MISSION_STATUS.DONE,
    label: MISSION_STATUS_LABEL[MISSION_STATUS.DONE],
    className: 'text-emerald-700'
  },
  { status: MISSION_STATUS.OVERDUE, label: 'Chưa làm · đã quá hạn', className: 'text-red-700' },
  {
    status: MISSION_STATUS.FAILED,
    label: MISSION_STATUS_LABEL[MISSION_STATUS.FAILED],
    className: 'text-amber-700'
  }
];

interface MissionDetailMetricsProps {
  counts: MissionDetail['counts'];
}

// Số việc theo từng trạng thái của người nhận; hoàn thành hiện dạng "đã xong / tổng số việc"
export function MissionDetailMetrics({ counts }: MissionDetailMetricsProps) {
  const getCount = (status: MissionStatus) => counts?.[status] ?? 0;
  // Tổng số việc gồm cả các trạng thái không hiển thị (chưa làm, đã huỷ)
  const total = Object.values(MISSION_STATUS).reduce((sum, status) => sum + getCount(status), 0);

  return (
    <div className='grid gap-3 sm:grid-cols-3'>
      {METRICS.map(({ status, label, className }) => (
        <DetailStat key={status} label={label}>
          <span className={cn('text-2xl font-semibold', className)}>
            {status === MISSION_STATUS.DONE ? `${getCount(status)} / ${total}` : getCount(status)}
          </span>
        </DetailStat>
      ))}
    </div>
  );
}
