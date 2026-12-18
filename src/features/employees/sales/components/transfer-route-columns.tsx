import type { ColumnDef } from '@tanstack/react-table';
import { createColumn } from '@/components/ui/table/column-helpers';
import { formatRouteSchedule } from '@/shared/utils';
import type { TransferRoute } from '../api/types';

export function getTransferRouteColumns(): ColumnDef<TransferRoute>[] {
  return [
    createColumn<TransferRoute>('name', 'Tuyến sẽ chuyển', (route) => (
      <span className='truncate font-medium' title={route.name}>
        {route.name}
      </span>
    )),
    createColumn<TransferRoute>(
      'schedule',
      'Ngày đi',
      (route) => <span className='whitespace-normal break-words'>{formatRouteSchedule(route)}</span>
    ),
    createColumn<TransferRoute>('customerCount', 'Khách', (route) => route.customerCount)
  ];
}
