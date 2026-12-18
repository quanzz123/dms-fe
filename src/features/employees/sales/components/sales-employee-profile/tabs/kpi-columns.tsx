import { createColumn } from '@/components/ui/table/column-helpers';
import { formatVnd } from '@/shared/utils';
import type { KpiPeriodItem, KpiPeriodType } from '../../../api/types';
import { KpiAchievementBadge } from '../../kpi-achievement-badge';
import { PERIOD_TABS } from '../kpi-toolbar';

const EMPTY_VALUE = '—';

// Hiển thị `đạt / mục tiêu`, mục tiêu null thì hiện —
const formatProgress = (achieved: number, target: number | null) =>
  `${achieved} / ${target ?? EMPTY_VALUE}`;

const NUMBER_COLUMN = { headerClassName: 'text-right', cellClassName: 'items-end' };

export function getKpiColumns(periodType: KpiPeriodType) {
  // Tiêu đề cột đầu đổi theo loại kỳ: Tháng / Quý / Năm
  const periodTitle = PERIOD_TABS.find((tab) => tab.value === periodType)?.label ?? 'Kỳ';

  return [
    createColumn<KpiPeriodItem>('period', periodTitle, (item) => item.period.label),
    createColumn<KpiPeriodItem>(
      'revenueTarget',
      'Mục tiêu DT',
      (item) => formatVnd(item.revenueTarget),
      NUMBER_COLUMN
    ),
    createColumn<KpiPeriodItem>(
      'netRevenue',
      'DT thuần',
      (item) => formatVnd(item.netRevenue),
      NUMBER_COLUMN
    ),
    createColumn<KpiPeriodItem>('achievedPercent', 'Đã đạt', (item) => (
      <KpiAchievementBadge rate={item.achievedPercent} />
    )),
    createColumn<KpiPeriodItem>(
      'visits',
      'Lượt ghé',
      (item) => formatProgress(item.visits, item.visitTarget),
      NUMBER_COLUMN
    ),
    createColumn<KpiPeriodItem>(
      'newCustomers',
      'Khách mới',
      (item) => formatProgress(item.newCustomers, item.newCustomerTarget),
      NUMBER_COLUMN
    )
  ];
}
