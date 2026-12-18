import { Link } from '@tanstack/react-router';
import {
  DetailInfoCell,
  DetailInfoGrid,
  DetailInfoLayout,
  DetailPanel,
  DetailPanelBody,
  DetailSection,
  DetailTabs
} from '@/components/detail/detail-panel';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { formatShortDateTime } from '@/shared/utils';
import type { SystemNotification } from '../api/types';
import { NOTIFICATION_REF, PUSH_STATUS, SYSTEM_TYPE_LABEL } from '../constants';
import { roleLabel } from '../utils';
import { PushStatusBadge } from './announcement-badges';

const FIRST_PAGE = { page: 1, perPage: 10 } as const;

// Lý do push không gửi (pushError) bằng tiếng Việt; mã lạ giữ nguyên
export const PUSH_ERROR_LABEL: Record<string, string> = {
  not_requested: 'Loại thông báo này chỉ hiện trong chuông của app, không báo về điện thoại',
  not_subscribed:
    'Điện thoại của nhân viên chưa nhận được thông báo (chưa đăng nhập app, đã đăng xuất hoặc tắt thông báo)',
  no_device:
    'Điện thoại của nhân viên chưa nhận được thông báo (chưa đăng nhập app, đã đăng xuất hoặc tắt thông báo)',
  push_not_configured: 'Hệ thống chưa bật gửi thông báo về điện thoại',
  push_not_accepted: 'Dịch vụ gửi thông báo từ chối, chưa gửi được về điện thoại'
};

const textOf = (value: unknown) => (typeof value === 'string' && value ? value : undefined);

// Nút mở màn của bản ghi liên quan trên CMS
function RelatedLink({ item }: { item: SystemNotification }) {
  const invoiceCode = textOf(item.data?.invoiceCode);
  const icon = <Icons.externalLink className='size-4' aria-hidden='true' />;
  switch (item.refType) {
    case NOTIFICATION_REF.ORDER:
      return (
        <Button variant='outline' asChild>
          <Link to='/delivery' search={{ ...FIRST_PAGE, search: invoiceCode }}>
            {icon}
            {invoiceCode ? `Xem đơn ${invoiceCode}` : 'Xem giao hàng'}
          </Link>
        </Button>
      );
    case NOTIFICATION_REF.RETURN_REQUEST:
      return (
        <Button variant='outline' asChild>
          <Link to='/return' search={FIRST_PAGE}>
            {icon}
            Xem trả hàng / bảo hành
          </Link>
        </Button>
      );
    case NOTIFICATION_REF.DELEGATION:
      return (
        <Button variant='outline' asChild>
          <Link to='/employees/substitute'>
            {icon}
            Xem giao thay
          </Link>
        </Button>
      );
    case NOTIFICATION_REF.KPI_TARGET:
      return (
        <Button variant='outline' asChild>
          <Link to='/employees/sales'>
            {icon}
            Xem KPI nhân viên
          </Link>
        </Button>
      );
    case NOTIFICATION_REF.VISIT:
      return (
        <Button variant='outline' asChild>
          <Link to='/sale-routes'>
            {icon}
            Xem tuyến đi
          </Link>
        </Button>
      );
    case NOTIFICATION_REF.TASK:
      return (
        <Button variant='outline' asChild>
          <Link to='/mission/by-person' search={FIRST_PAGE}>
            {icon}
            Xem nhiệm vụ
          </Link>
        </Button>
      );
    default:
      return null;
  }
}

// Chi tiết một bản ghi nhật ký hệ thống: các trường dạng lưới ô, tiêu đề + nội dung bên dưới,
// nút mở bản ghi liên quan ở cuối tab Thông tin
export function SystemLogDetailPanel({ item }: { item: SystemNotification }) {
  const pushReason = item.pushError ? (PUSH_ERROR_LABEL[item.pushError] ?? item.pushError) : null;
  const related = <RelatedLink item={item} />;
  return (
    <DetailPanel>
      <DetailPanelBody>
        <DetailTabs
          aria-label='Chi tiết nhật ký'
          tabs={[
            {
              value: 'info',
              label: 'Thông tin',
              content: (
                <DetailInfoLayout actions={item.refType ? related : undefined}>
                  <DetailSection>
                    <DetailInfoGrid className='sm:grid-cols-4'>
                      <DetailInfoCell label='Loại'>
                        {SYSTEM_TYPE_LABEL[item.type] ?? item.type}
                      </DetailInfoCell>
                      <DetailInfoCell label='Người nhận'>
                        {item.recipient.fullName ?? `#${item.recipient.id}`}
                        <span className='text-muted-foreground block text-sm font-normal'>
                          {roleLabel(item.recipient.role)}
                        </span>
                      </DetailInfoCell>
                      <DetailInfoCell label='Tạo lúc'>
                        {formatShortDateTime(item.createdAt, ' · ')}
                      </DetailInfoCell>
                      <DetailInfoCell label='Đọc lúc'>
                        {item.readAt ? formatShortDateTime(item.readAt, ' · ') : 'Chưa đọc'}
                      </DetailInfoCell>
                      <DetailInfoCell label='Báo về điện thoại'>
                        <span className='flex flex-wrap items-center gap-2'>
                          <PushStatusBadge status={item.pushStatus} />
                          {item.pushedAt && item.pushStatus === PUSH_STATUS.SENT && (
                            <span className='text-muted-foreground text-sm font-normal'>
                              {formatShortDateTime(item.pushedAt)}
                            </span>
                          )}
                        </span>
                      </DetailInfoCell>
                      {pushReason && (
                        <DetailInfoCell label='Lý do' className='sm:col-span-3'>
                          <span
                            className={
                              item.pushStatus === PUSH_STATUS.FAILED
                                ? 'text-destructive'
                                : 'font-normal'
                            }
                          >
                            {pushReason}
                          </span>
                        </DetailInfoCell>
                      )}
                    </DetailInfoGrid>
                    <dl>
                      <DetailInfoCell label='Nội dung'>
                        <span className='block font-semibold'>{item.title}</span>
                        <span className='block leading-relaxed font-normal whitespace-pre-wrap'>
                          {item.body}
                        </span>
                      </DetailInfoCell>
                    </dl>
                  </DetailSection>
                </DetailInfoLayout>
              )
            }
          ]}
        />
      </DetailPanelBody>
    </DetailPanel>
  );
}
