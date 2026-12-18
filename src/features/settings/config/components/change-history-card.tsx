import { Fragment, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDateTime } from '@/shared/utils';
import { SettingsSection } from '../../components/settings-section';
import { OPERATION_CONFIG_GROUPS } from '../constants';
import { operationConfigHistoryQueryOptions } from '../api/queries';

const PREVIEW_LIMIT = 3;
const LOAD_MORE_STEP = 20;

const UNIT_BY_KEY: Record<string, string | undefined> = Object.fromEntries(
  OPERATION_CONFIG_GROUPS.flatMap((group) => group.fields).map((field) => [field.key, field.unit])
);

const formatValue = (key: string, value: string | null) => {
  if (value === null || value === '') return '—';
  const unit = UNIT_BY_KEY[key];
  return unit ? `${value} ${unit}` : value;
};

export function ChangeHistoryCard() {
  const [limit, setLimit] = useState(PREVIEW_LIMIT);
  const historyQuery = useQuery(operationConfigHistoryQueryOptions({ limit, offset: 0 }));

  if (historyQuery.isPending) {
    return (
      <SettingsSection title='Lịch sử thay đổi'>
        {/* Giữ chỗ đúng bố cục một mục lịch sử: dòng thay đổi + dòng thời gian/người sửa, cách nhau bởi đường kẻ */}
        <div className='flex flex-col' aria-busy='true'>
          {Array.from({ length: PREVIEW_LIMIT }, (_, index) => (
            <Fragment key={index}>
              {index > 0 && <Separator className='my-3' />}
              <div className='flex flex-col gap-2 py-0.5'>
                <Skeleton className={index % 2 ? 'h-4 w-72 max-w-full' : 'h-4 w-96 max-w-full'} />
                <Skeleton className='h-3 w-48' />
              </div>
            </Fragment>
          ))}
        </div>
      </SettingsSection>
    );
  }

  // Chỉ hiện khung lỗi khi chưa có dữ liệu; refetch nền lỗi thì giữ danh sách đang xem
  if (historyQuery.isLoadingError) {
    return (
      <SettingsSection title='Lịch sử thay đổi'>
        <div className='flex min-h-32 flex-col items-center justify-center gap-3 rounded-lg border p-5 text-center'>
          <Icons.warning className='text-destructive size-5' aria-hidden='true' />
          <p className='text-sm font-medium'>Không thể tải lịch sử thay đổi</p>
          <Button variant='outline' size='sm' onClick={() => historyQuery.refetch()}>
            Thử lại
          </Button>
        </div>
      </SettingsSection>
    );
  }

  const { items, meta } = historyQuery.data;
  const remaining = Math.max(meta.total - items.length, 0);

  return (
    <SettingsSection title='Lịch sử thay đổi'>
      {items.length === 0 ? (
        <p className='text-muted-foreground text-sm'>Chưa có thay đổi nào</p>
      ) : (
        <div className='flex max-h-80 flex-col overflow-y-auto pr-1'>
          {items.map((item, index) => (
            <Fragment key={item.id}>
              {index > 0 && <Separator className='my-3' />}
              <div className='flex flex-col gap-1'>
                <p className='text-sm'>
                  <span className='font-semibold'>{item.title}</span>
                  {' · '}
                  {formatValue(item.key, item.oldValue)} → {formatValue(item.key, item.newValue)}
                </p>
                <p className='text-muted-foreground text-[13px]'>
                  {formatDateTime(item.changedAt)} · {item.changedBy?.name ?? 'Hệ thống'}
                </p>
              </div>
            </Fragment>
          ))}
        </div>
      )}
      {(remaining > 0 || limit > PREVIEW_LIMIT) && (
        <div className='mt-3 flex items-center gap-4'>
          {remaining > 0 && (
            <Button
              type='button'
              variant='link'
              className='h-auto p-0 text-sm'
              disabled={historyQuery.isPlaceholderData}
              onClick={() => setLimit(limit + LOAD_MORE_STEP)}
            >
              Xem thêm
            </Button>
          )}
          {limit > PREVIEW_LIMIT && items.length > PREVIEW_LIMIT && (
            <Button
              type='button'
              variant='link'
              className='h-auto p-0 text-sm'
              onClick={() => setLimit(PREVIEW_LIMIT)}
            >
              Thu gọn
            </Button>
          )}
        </div>
      )}
    </SettingsSection>
  );
}
