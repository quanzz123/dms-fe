import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { DetailListSkeleton } from '@/components/detail/detail-panel';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useDebouncedCallback } from '@/hooks/use-debounced-callback';
import { formatShortDateTime } from '@/shared/utils';
import { announcementRecipientsQueryOptions } from '../api/queries';
import { PUSH_STATUS } from '../constants';
import { formatCount, roleLabel } from '../utils';
import { PushStatusBadge } from './announcement-badges';
import { PUSH_ERROR_LABEL } from './system-log-detail-panel';

const PAGE_SIZE = 10;
const READ_FILTER = { ALL: 'all', READ: 'read', UNREAD: 'unread' } as const;
type ReadFilter = (typeof READ_FILTER)[keyof typeof READ_FILTER];

const readParam = (filter: ReadFilter) =>
  filter === READ_FILTER.ALL ? undefined : filter === READ_FILTER.READ;

// Ai đã nhận một thông báo đã gửi: đã đọc lúc nào, push có tới không
export function AnnouncementRecipients({
  announcementId,
  total,
  readCount
}: {
  announcementId: number;
  total: number;
  readCount: number;
}) {
  const [readFilter, setReadFilter] = useState<ReadFilter>(READ_FILTER.ALL);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState<string | undefined>();
  const [page, setPage] = useState(1);
  const applySearch = useDebouncedCallback((value: string) => {
    setSearch(value.trim() || undefined);
    setPage(1);
  }, 400);

  const { data, isPending, isError, isFetching, refetch } = useQuery(
    announcementRecipientsQueryOptions(announcementId, {
      read: readParam(readFilter),
      search,
      limit: PAGE_SIZE,
      offset: (page - 1) * PAGE_SIZE
    })
  );
  const pageCount = Math.max(1, Math.ceil((data?.meta.total ?? 0) / PAGE_SIZE));

  return (
    <div className='space-y-3'>
      <div className='flex flex-wrap items-center gap-2'>
        <ToggleGroup
          type='single'
          variant='outline'
          aria-label='Lọc người nhận'
          value={readFilter}
          onValueChange={(value) => {
            if (!value) return;
            setReadFilter(value as ReadFilter);
            setPage(1);
          }}
          className='bg-card'
        >
          <ToggleGroupItem value={READ_FILTER.ALL} className='px-3'>
            Tất cả <span className='text-muted-foreground ml-1 text-xs'>{formatCount(total)}</span>
          </ToggleGroupItem>
          <ToggleGroupItem value={READ_FILTER.READ} className='px-3'>
            Đã đọc{' '}
            <span className='text-muted-foreground ml-1 text-xs'>{formatCount(readCount)}</span>
          </ToggleGroupItem>
          <ToggleGroupItem value={READ_FILTER.UNREAD} className='px-3'>
            Chưa đọc{' '}
            <span className='text-muted-foreground ml-1 text-xs'>
              {formatCount(Math.max(0, total - readCount))}
            </span>
          </ToggleGroupItem>
        </ToggleGroup>
        <div className='relative min-w-0 flex-1 sm:max-w-64'>
          <Icons.search
            className='text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2'
            aria-hidden='true'
          />
          <Input
            value={searchInput}
            onChange={(event) => {
              setSearchInput(event.target.value);
              applySearch(event.target.value);
            }}
            placeholder='Tìm tên người nhận'
            aria-label='Tìm tên người nhận'
            className='bg-card pl-9'
          />
        </div>
        {isFetching && !isPending && (
          <Icons.spinner className='text-muted-foreground size-4 animate-spin' aria-hidden='true' />
        )}
      </div>

      {isPending ? (
        <DetailListSkeleton count={4} withTrailing />
      ) : isError ? (
        <div className='flex items-center gap-3 text-sm'>
          <span className='text-destructive'>Không tải được danh sách người nhận</span>
          <Button variant='outline' size='sm' onClick={() => refetch()}>
            Thử lại
          </Button>
        </div>
      ) : data.items.length === 0 ? (
        <p className='text-muted-foreground py-4 text-center text-sm'>
          {search ? 'Không có ai khớp tên đã tìm' : 'Không có người nhận nào'}
        </p>
      ) : (
        <div className='bg-card overflow-x-auto rounded-lg border'>
          <table className='w-full min-w-[560px] text-sm'>
            <thead className='bg-muted/50 text-muted-foreground'>
              <tr className='text-left'>
                <th className='px-3 py-2 font-medium'>Người nhận</th>
                <th className='px-3 py-2 font-medium'>Đọc lúc</th>
                <th className='px-3 py-2 font-medium'>Báo về điện thoại</th>
              </tr>
            </thead>
            <tbody className='divide-y'>
              {data.items.map((recipient) => (
                <tr key={recipient.userId}>
                  <td className='px-3 py-2'>
                    <div className='font-medium'>
                      {recipient.fullName ?? `#${recipient.userId}`}
                    </div>
                    <div className='text-muted-foreground text-xs'>{roleLabel(recipient.role)}</div>
                  </td>
                  <td className='px-3 py-2'>
                    {recipient.readAt ? (
                      <span className='flex items-center gap-1.5'>
                        <Icons.checks className='text-primary size-4' aria-hidden='true' />
                        {formatShortDateTime(recipient.readAt)}
                      </span>
                    ) : (
                      <span className='text-muted-foreground'>Chưa đọc</span>
                    )}
                  </td>
                  <td className='px-3 py-2'>
                    {recipient.pushStatus !== PUSH_STATUS.SENT && recipient.pushError ? (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span className='inline-flex cursor-help'>
                            <PushStatusBadge status={recipient.pushStatus} />
                          </span>
                        </TooltipTrigger>
                        <TooltipContent className='max-w-xs'>
                          {PUSH_ERROR_LABEL[recipient.pushError] ?? recipient.pushError}
                        </TooltipContent>
                      </Tooltip>
                    ) : (
                      <PushStatusBadge status={recipient.pushStatus} />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pageCount > 1 && (
        <div className='flex items-center justify-end gap-2 text-sm'>
          <span className='text-muted-foreground'>
            Trang {page}/{pageCount}
          </span>
          <Button
            variant='outline'
            size='icon'
            aria-label='Trang trước'
            disabled={page <= 1}
            onClick={() => setPage((current) => current - 1)}
          >
            <Icons.chevronLeft className='size-4' aria-hidden='true' />
          </Button>
          <Button
            variant='outline'
            size='icon'
            aria-label='Trang sau'
            disabled={page >= pageCount}
            onClick={() => setPage((current) => current + 1)}
          >
            <Icons.chevronRight className='size-4' aria-hidden='true' />
          </Button>
        </div>
      )}
    </div>
  );
}
