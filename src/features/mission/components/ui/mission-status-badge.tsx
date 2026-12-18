import { StatusBadge, STATUS_TONE, type StatusTone } from '@/components/status-badge';
import {
  MISSION_STATUS,
  MISSION_TASK_STATUS,
  type MissionStatus,
  type MissionTaskStatus
} from '@/constants';
import { MISSION_STATUS_LABEL, MISSION_TASK_STATUS_LABEL } from '../../constants';

const STATUS_TONE_MAP: Record<MissionStatus | MissionTaskStatus, StatusTone> = {
  [MISSION_TASK_STATUS.COMPLETED]: STATUS_TONE.SUCCESS,
  [MISSION_TASK_STATUS.INCOMPLETE]: STATUS_TONE.WARNING,
  [MISSION_STATUS.TODO]: STATUS_TONE.INFO,
  [MISSION_STATUS.OVERDUE]: STATUS_TONE.DANGER,
  [MISSION_STATUS.DONE]: STATUS_TONE.SUCCESS,
  [MISSION_STATUS.FAILED]: STATUS_TONE.WARNING,
  [MISSION_STATUS.CANCELLED]: STATUS_TONE.OTHER
};

// Badge trạng thái, dùng cho cả nhiệm vụ và người nhận
export function MissionStatusBadge({
  status,
  className
}: {
  status: MissionStatus | MissionTaskStatus;
  className?: string;
}) {
  // Giá trị lạ từ BE (chưa có trong enum) vẫn hiển thị nguyên văn thay vì badge trống
  const label =
    status in MISSION_TASK_STATUS_LABEL
      ? MISSION_TASK_STATUS_LABEL[status as MissionTaskStatus]
      : (MISSION_STATUS_LABEL[status as MissionStatus] ?? status);
  return (
    <StatusBadge tone={STATUS_TONE_MAP[status] ?? STATUS_TONE.OTHER} className={className}>
      {label}
    </StatusBadge>
  );
}
