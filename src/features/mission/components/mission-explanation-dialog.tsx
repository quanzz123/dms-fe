import { useEffect, useState } from 'react';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { ImageSliderModal } from '@/components/ui/image-slider-modal';
import { Separator } from '@/components/ui/separator';
import { UserAvatar } from '@/features/users/components/user-avatar';
import {
  DIALOG_FIXED_LAYOUT,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFixedFooter,
  DialogFixedHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { MISSION_STATUS } from '@/constants';
import { formatDate, formatTime } from '@/shared/utils';
import type { MissionAssignment, MissionAssignmentPhoto, MissionDetail } from '../api/types';
import { MISSION_USER_ROLE_LABEL } from '../constants';
import { Field } from './ui/mission-field';
import { MissionStatusBadge } from './ui/mission-status-badge';

// Số ảnh tối đa hiển thị trong lưới (1 hàng 4 ảnh), phần còn lại hiển thị dạng +N
const MAX_VISIBLE_PHOTOS = 4;

interface MissionExplanationDialogProps {
  assignment: MissionAssignment | null;
  // Thông tin chung của nhiệm vụ cha
  mission: Pick<MissionDetail, 'title' | 'content' | 'createdBy'>;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // Thứ tự (bắt đầu từ 1, 0 nếu không nằm trong danh sách) và tổng số người xem được giải trình
  position: number;
  total: number;
  onPrevious: () => void;
  onNext: () => void;
}

// Popup giữa màn hình (Dialog) hiện giải trình / kết quả của một người nhận.
// TODO: mới có khung layout. Cần nhận dữ liệu giải trình (MissionAssignmentExplanation) và hiển thị vào phần thân.
export function MissionExplanationDialog({
  assignment,
  mission,
  open,
  onOpenChange,
  position,
  total,
  onPrevious,
  onNext
}: MissionExplanationDialogProps) {
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);

  useEffect(() => {
    setViewerIndex(null);
  }, [assignment?.id]);

  // Không hoàn thành là giải trình (ảnh và thời điểm giải trình), còn lại là kết quả
  const isExplanation = assignment?.status === MISSION_STATUS.FAILED;
  const photos =
    (isExplanation ? assignment.explanation?.photos : assignment?.result?.photos) ?? [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={cn(DIALOG_FIXED_LAYOUT, 'sm:max-w-lg')}>
        <DialogFixedHeader>
          {/* Header: avatar chữ viết tắt, tên, vai trò và badge trạng thái của người nhận */}
          {assignment && (
            <div className='space-y-3'>
              <div className='flex items-center gap-3'>
                <UserAvatar
                  user={{ fullName: assignment.assignee.fullName }}
                  className='size-10'
                  fallbackClassName='text-sm font-semibold'
                />
                <div className='min-w-0 flex-1'>
                  <DialogTitle className='truncate text-base font-bold'>
                    {assignment.assignee.fullName}
                  </DialogTitle>
                  <DialogDescription className='text-muted-foreground text-sm'>
                    {MISSION_USER_ROLE_LABEL[assignment.assignee.role]}
                  </DialogDescription>
                </div>
              </div>
              {/* Badge nằm dưới cả hàng, canh lề trái thẳng với avatar */}
              <MissionStatusBadge status={assignment.status} />
            </div>
          )}
          {!assignment && (
            <>
              <DialogTitle className='sr-only'>Chi tiết giải trình</DialogTitle>
              <DialogDescription className='sr-only' />
            </>
          )}
        </DialogFixedHeader>

        <DialogBody>
          {assignment && (
            <div className='space-y-5'>
              {/* Khối thông tin chung: hạn / hoàn thành (hoặc giải trình) lúc, người giao, nội dung nhiệm vụ */}
              <div className='grid grid-cols-2 gap-8'>
                <Field label='Hạn'>
                  <DateTimeValue value={assignment.dueAt} />
                </Field>
                <Field label={isExplanation ? 'Giải trình lúc' : 'Hoàn thành lúc'}>
                  <DateTimeValue
                    value={
                      isExplanation
                        ? (assignment.explainedAt ?? assignment.explanation?.explainedAt)
                        : (assignment.completedAt ?? assignment.result?.completedAt)
                    }
                  />
                </Field>
              </div>

              <Field label='Giao bởi'>
                <span className='text-foreground text-sm font-medium'>
                  {mission.createdBy?.fullName ?? '—'}
                </span>
              </Field>

              <div className='space-y-2'>
                <p className='text-muted-foreground text-sm font-semibold'>Nhiệm vụ</p>
                <p className='text-foreground text-base font-semibold'>{mission.title}</p>
                <p className='text-foreground text-sm whitespace-pre-wrap'>
                  {mission.content || '—'}
                </p>
              </div>


              <div className='space-y-3'>
                <Separator />

                {/* Hoàn thành: ảnh kết quả, bên dưới là ghi chú */}
                {assignment.status === MISSION_STATUS.DONE && (
                  <div className='space-y-3'>
                    <p className='text-muted-foreground text-sm font-semibold'>
                      Kết quả của {assignment.assignee.fullName}
                    </p>
                    <PhotoGrid
                      photos={photos}
                      ownerName={assignment.assignee.fullName}
                      onSelect={setViewerIndex}
                    />
                    <Field label='Ghi chú'>
                      <p className='text-foreground text-sm whitespace-pre-line'>
                        {assignment.result?.note || '—'}
                      </p>
                    </Field>
                  </div>
                )}

                {/* Không hoàn thành: lý do, nội dung và ảnh giải trình */}
                {assignment.status === MISSION_STATUS.FAILED && (
                  <div className='space-y-3'>
                    <p className='text-muted-foreground text-sm font-semibold'>
                      Giải trình của {assignment.assignee.fullName}
                    </p>
                    <Field label='Lý do'>
                      <span className='text-foreground text-sm font-medium'>
                        {assignment.explanation?.reasonName || '—'}
                      </span>
                    </Field>
                    <Field label='Nội dung'>
                      <p className='text-foreground text-sm whitespace-pre-line'>
                        {assignment.explanation?.content || '—'}
                      </p>
                    </Field>
                    <PhotoGrid
                      photos={photos}
                      ownerName={assignment.assignee.fullName}
                      onSelect={setViewerIndex}
                    />
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogBody>

        <DialogFixedFooter className='items-center justify-between'>
          {/* Góc trái: thứ tự người đang xem trên tổng số người có giải trình */}
          <span className='text-muted-foreground text-sm'>
            {position > 0 ? position : '—'} / {total}
          </span>
          {/* Góc phải: chuyển sang người trước / người sau */}
          <div className='flex gap-2'>
            <Button variant='outline' disabled={position <= 1} onClick={onPrevious}>
              <Icons.chevronLeft aria-hidden='true' />
              Người trước
            </Button>
            <Button variant='outline' disabled={position < 1 || position >= total} onClick={onNext}>
              Người sau
              <Icons.chevronRight aria-hidden='true' />
            </Button>
          </div>
        </DialogFixedFooter>
        {/* Đặt trong DialogContent để bấm trong modal không bị coi là bấm ra ngoài dialog */}
        <ImageSliderModal
          images={photos.map((photo) => ({ id: String(photo.mediaId), url: photo.url }))}
          initialIndex={viewerIndex ?? 0}
          open={viewerIndex !== null}
          onOpenChange={(o) => {
            if (!o) setViewerIndex(null);
          }}
          title={assignment ? `Ảnh của ${assignment.assignee.fullName}` : undefined}
        />
      </DialogContent>
    </Dialog>
  );
}

// Giờ rồi đến ngày tháng năm, ví dụ "17:00 09/11/2026"
function DateTimeValue({ value }: { value: string | null | undefined }) {
  if (!value) return <span className='text-foreground text-sm font-medium'>—</span>;
  return (
    <span className='text-foreground text-sm font-medium'>
      {formatTime(value)} {formatDate(value)}
    </span>
  );
}

// Lưới ảnh 1 hàng; ảnh cuối phủ +N cho phần còn lại, bấm ảnh để mở trình xem
function PhotoGrid({
  photos,
  ownerName,
  onSelect
}: {
  photos: MissionAssignmentPhoto[];
  ownerName: string;
  onSelect: (index: number) => void;
}) {
  if (photos.length === 0) return null;
  const hiddenCount = photos.length - MAX_VISIBLE_PHOTOS;

  return (
    <div className='grid grid-cols-4 gap-3'>
      {photos.slice(0, MAX_VISIBLE_PHOTOS).map((photo, index) => (
        <button
          key={photo.mediaId}
          type='button'
          title='Xem ảnh'
          onClick={() => onSelect(index)}
          className='bg-muted relative aspect-square cursor-zoom-in overflow-hidden rounded-xl border transition-opacity hover:opacity-90'
        >
          <img
            src={photo.url}
            alt={`Hình ảnh ${index + 1} của ${ownerName}`}
            loading='lazy'
            className='size-full object-cover'
          />
          {index === MAX_VISIBLE_PHOTOS - 1 && hiddenCount > 0 && (
            <span className='absolute inset-0 flex items-center justify-center bg-black/50 text-lg font-semibold text-white'>
              +{hiddenCount}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
