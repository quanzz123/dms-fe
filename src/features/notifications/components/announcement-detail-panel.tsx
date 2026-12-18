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
  DetailStat,
  DetailTabs
} from '@/components/detail/detail-panel';
import { Icons } from '@/components/icons';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatShortDateTime } from '@/shared/utils';
import { announcementQueryOptions } from '../api/queries';
import type { Announcement, NotificationAttachment } from '../api/types';
import { ANNOUNCEMENT_AUDIENCE, ANNOUNCEMENT_STATUS, AUDIENCE_LABEL } from '../constants';
import { formatCount, formatFileSize, formatRate, readRate } from '../utils';
import { AudienceIcon } from './announcement-badges';
import {
  ACTION_LABEL,
  ANNOUNCEMENT_ACTION,
  actionsFor,
  type AnnouncementAction
} from './use-announcement-actions';
import { AnnouncementRecipients } from './announcement-recipients';

export function AttachmentList({ attachments }: { attachments: NotificationAttachment[] }) {
  if (attachments.length === 0) {
    return <p className='text-muted-foreground text-sm'>Không có tệp đính kèm</p>;
  }
  return (
    <ul className='grid gap-2 sm:grid-cols-2'>
      {attachments.map((file) => (
        <li key={file.mediaId}>
          <a
            href={file.url}
            target='_blank'
            rel='noreferrer'
            className='bg-card hover:border-primary/40 flex items-center gap-3 rounded-lg border p-2.5 transition-colors'
          >
            <span className='bg-destructive/10 text-destructive flex size-9 shrink-0 items-center justify-center rounded-md'>
              <Icons.fileTypePdf className='size-5' aria-hidden='true' />
            </span>
            <span className='min-w-0 flex-1'>
              <span className='block truncate text-sm font-medium'>{file.fileName}</span>
              <span className='text-muted-foreground text-xs'>{formatFileSize(file.fileSize)}</span>
            </span>
            <Icons.externalLink
              className='text-muted-foreground size-4 shrink-0'
              aria-hidden='true'
            />
          </a>
        </li>
      ))}
    </ul>
  );
}

const ACTION_ICON = {
  [ANNOUNCEMENT_ACTION.EDIT]: Icons.edit,
  [ANNOUNCEMENT_ACTION.SEND]: Icons.send,
  [ANNOUNCEMENT_ACTION.UNSCHEDULE]: Icons.clock,
  [ANNOUNCEMENT_ACTION.DELETE]: Icons.trash
} as const;

// Xoá, Huỷ hẹn màu đỏ; Sửa, Gửi màu xanh primary
const ACTION_VARIANT = {
  [ANNOUNCEMENT_ACTION.EDIT]: 'default',
  [ANNOUNCEMENT_ACTION.SEND]: 'default',
  [ANNOUNCEMENT_ACTION.UNSCHEDULE]: 'destructive',
  [ANNOUNCEMENT_ACTION.DELETE]: 'destructive'
} as const;

interface AnnouncementDetailPanelProps {
  item: Announcement;
  onAction: (action: AnnouncementAction, item: Announcement, userCount?: number) => void;
}

// Chi tiết một thông báo nội bộ, mở ngay dưới dòng của bảng
export function AnnouncementDetailPanel({ item, onAction }: AnnouncementDetailPanelProps) {
  const { data: detail, isPending, isError, refetch } = useQuery(announcementQueryOptions(item.id));

  if (isPending) return <DetailPanelSkeleton fieldCount={3} />;
  if (isError) {
    return (
      <DetailPanelError message='Không tải được chi tiết thông báo' onRetry={() => refetch()} />
    );
  }

  const isSent = detail.status === ANNOUNCEMENT_STATUS.SENT;
  // Nút đỏ (Xoá, Huỷ hẹn) luôn đứng bên trái, các nút khác theo sau
  const allowed = actionsFor(detail);
  const actions = [
    ...allowed.filter((action) => ACTION_VARIANT[action] === 'destructive'),
    ...allowed.filter((action) => ACTION_VARIANT[action] !== 'destructive')
  ];
  const total = detail.recipientCount ?? 0;
  const isUsers = detail.audience === ANNOUNCEMENT_AUDIENCE.USERS;

  const actionButtons = actions.map((action) => {
    const Icon = ACTION_ICON[action];
    return (
      <Button
        key={action}
        variant={ACTION_VARIANT[action]}
        onClick={() => onAction(action, detail, detail.targets.length)}
      >
        <Icon className='size-4' aria-hidden='true' />
        {ACTION_LABEL[action]}
      </Button>
    );
  });

  const infoTab = (
    <DetailInfoLayout actions={actionButtons.length > 0 ? actionButtons : undefined}>
      <DetailSection>
        <DetailInfoGrid className='sm:grid-cols-4'>
          <DetailInfoCell label='Gửi tới'>
            <span className='flex items-center gap-2'>
              <AudienceIcon audience={detail.audience} className='text-muted-foreground size-4' />
              {isUsers
                ? `${detail.targets.length} người được chọn`
                : AUDIENCE_LABEL[detail.audience]}
            </span>
          </DetailInfoCell>
          <DetailInfoCell label='Người tạo'>
            {detail.createdBy ? (detail.createdBy.fullName ?? `#${detail.createdBy.userId}`) : '—'}
          </DetailInfoCell>
          {!isSent && (
            <DetailInfoCell label='Hẹn gửi lúc'>
              {detail.scheduledAt
                ? formatShortDateTime(detail.scheduledAt, ' · ')
                : 'Chưa đặt lịch'}
            </DetailInfoCell>
          )}
          <DetailInfoCell label='Sửa lần cuối'>
            {formatShortDateTime(detail.updatedAt, ' · ')}
          </DetailInfoCell>
          {isUsers && detail.targets.length > 0 && (
            <DetailInfoCell label='Người được chọn'>
              <span className='flex max-h-32 flex-wrap gap-1.5 overflow-y-auto'>
                {detail.targets.map((target) => (
                  <Badge key={target.userId} variant='secondary' className='font-normal'>
                    {target.fullName ?? `#${target.userId}`}
                  </Badge>
                ))}
              </span>
            </DetailInfoCell>
          )}
        </DetailInfoGrid>
        <dl>
          <DetailInfoCell label='Nội dung'>
            <span className='leading-relaxed whitespace-pre-wrap'>{detail.body}</span>
          </DetailInfoCell>
        </dl>
      </DetailSection>

      {detail.attachments.length > 0 && (
        <DetailSection title={`Tệp đính kèm (${detail.attachments.length})`}>
          <AttachmentList attachments={detail.attachments} />
        </DetailSection>
      )}

      {isSent && (
        <DetailSection>
          <div className='grid gap-3 sm:grid-cols-4'>
            <DetailStat label='Người nhận'>
              <span className='text-xl font-semibold tabular-nums'>{formatCount(total)}</span>
            </DetailStat>
            <DetailStat label='Đã đọc'>
              <span className='text-xl font-semibold tabular-nums'>
                {formatCount(detail.readCount)}
                <span className='text-muted-foreground ml-1.5 text-sm font-normal'>
                  {formatRate(readRate(detail.readCount, total))}
                </span>
              </span>
            </DetailStat>
            <DetailStat label='Báo về điện thoại' className='sm:col-span-2'>
              <div className='flex flex-wrap gap-x-4 gap-y-1 text-sm'>
                <span>
                  <span className='font-semibold tabular-nums'>
                    {formatCount(detail.push.sent)}
                  </span>{' '}
                  đã gửi
                </span>
                {detail.push.pending > 0 && (
                  <span>
                    <span className='font-semibold tabular-nums'>
                      {formatCount(detail.push.pending)}
                    </span>{' '}
                    đang chờ
                  </span>
                )}
                <span className={detail.push.failed > 0 ? 'text-destructive' : undefined}>
                  <span className='font-semibold tabular-nums'>
                    {formatCount(detail.push.failed)}
                  </span>{' '}
                  gửi lỗi
                </span>
                <span className='text-muted-foreground'>
                  <span className='font-semibold tabular-nums'>
                    {formatCount(detail.push.skipped)}
                  </span>{' '}
                  không gửi
                </span>
              </div>
            </DetailStat>
          </div>
        </DetailSection>
      )}
    </DetailInfoLayout>
  );

  return (
    <DetailPanel>
      <DetailPanelBody>
        <DetailTabs
          aria-label='Chi tiết thông báo'
          tabs={[
            { value: 'info', label: 'Thông tin', content: infoTab },
            {
              value: 'recipients',
              label: `Người nhận (${formatCount(total)})`,
              hidden: !isSent,
              content: (
                <AnnouncementRecipients
                  announcementId={detail.id}
                  total={total}
                  readCount={detail.readCount}
                />
              )
            }
          ]}
        />
      </DetailPanelBody>
    </DetailPanel>
  );
}
