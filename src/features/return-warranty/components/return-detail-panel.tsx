import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '@/components/ui/alert-dialog';
import {
  DetailInfoLayout,
  DetailInfoList,
  DetailInfoRow,
  DetailPanel,
  DetailPanelBody,
  DetailSection,
  DetailTabs
} from '@/components/detail/detail-panel';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ImageSliderModal } from '@/components/ui/image-slider-modal';
import { RETURN_STATUS } from '@/constants';
import { getApiErrorMessage } from '@/lib/api-error';
import { formatDateTime } from '@/shared/utils';
import { updateReturnRequestMutation } from '../api/mutations';
import { returnRequestQueryOptions } from '../api/queries';
import type { ReturnRequest } from '../api/types';

type ConfirmAction = 'reject' | 'create-pos-ticket';

interface ReturnDetailPanelProps {
  item: ReturnRequest;
  // Gọi khi đã xử lý xong (từ chối / gắn phiếu POS) để đóng panel
  onDone: () => void;
}

// Chi tiết phiếu trả hàng / bảo hành, mở ngay dưới dòng của bảng
export function ReturnDetailPanel({ item, onDone }: ReturnDetailPanelProps) {
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const [confirmAction, setConfirmAction] = useState<ConfirmAction | null>(null);
  const [posCode, setPosCode] = useState('');

  // Hiển thị ngay dữ liệu của dòng, bổ sung nội dung khi API chi tiết trả về
  const { data: detail, isError } = useQuery(returnRequestQueryOptions(item.id));
  const photos = detail?.photos ?? item.photos ?? [];

  const updateMutation = useMutation({
    ...updateReturnRequestMutation,
    onError: (error) => toast.error(getApiErrorMessage(error, 'Không thể cập nhật yêu cầu'))
  });
  const isPending = item.status === RETURN_STATUS.PENDING;
  const isLocked = updateMutation.isPending || !isPending;
  const isRejecting = confirmAction === 'reject';

  // Mã phiếu trả trên POS không bắt buộc: bỏ trống thì không gửi returnCode
  const submitCreatePosTicket = () => {
    updateMutation.mutate(
      {
        id: item.id,
        values: { status: RETURN_STATUS.PROCESSED, returnCode: posCode.trim() || undefined }
      },
      {
        onSuccess: () => {
          toast.success('Cập nhật trạng thái yêu cầu thành công');
          onDone();
        },
        onSettled: () => setConfirmAction(null)
      }
    );
  };

  const submitReject = () => {
    updateMutation.mutate(
      { id: item.id, values: { status: RETURN_STATUS.REJECTED } },
      {
        onSuccess: () => {
          toast.success('Đã từ chối yêu cầu');
          onDone();
        },
        onSettled: () => setConfirmAction(null)
      }
    );
  };

  const updatedLabel = [
    detail?.handledBy?.fullName,
    detail?.handledAt ? formatDateTime(detail.handledAt) : null
  ]
    .filter(Boolean)
    .join(' · ');

  const photoSection = (
    <DetailSection title={`Ảnh${photos.length ? ` (${photos.length})` : ''}`}>
      {photos.length ? (
        <div className='flex flex-wrap gap-3'>
          {photos.map((photo, index) => (
            <button
              key={photo.mediaId}
              type='button'
              title='Xem ảnh'
              onClick={() => setViewerIndex(index)}
              className='bg-muted relative aspect-[4/3] w-36 cursor-zoom-in overflow-hidden rounded-lg border transition-opacity hover:opacity-90'
            >
              <img
                src={photo.url}
                alt={`Hình ảnh ${index + 1} của phiếu ${item.code}`}
                loading='lazy'
                className='size-full object-cover'
              />
            </button>
          ))}
        </div>
      ) : (
        <p className='text-muted-foreground text-sm'>Không có ảnh</p>
      )}
    </DetailSection>
  );

  return (
    <DetailPanel>
      <DetailPanelBody>
        <DetailTabs
          aria-label='Chi tiết phiếu trả hàng'
          tabs={[
            {
              value: 'info',
              label: 'Thông tin',
              content: (
                <DetailInfoLayout
                  actions={
                    isPending && (
                      <>
                        <Button
                          variant='destructive'
                          disabled={isLocked}
                          onClick={() => setConfirmAction('reject')}
                        >
                          Từ chối
                        </Button>
                        <Button
                          disabled={isLocked}
                          onClick={() => {
                            setPosCode('');
                            setConfirmAction('create-pos-ticket');
                          }}
                        >
                          <Icons.check aria-hidden='true' />
                          Đánh dấu đã xử lý
                        </Button>
                      </>
                    )
                  }
                  aside={photoSection}
                >
                  {/* Mã, loại, khách hàng, người gửi, đơn gốc, trạng thái, ngày gửi đã có trên dòng */}
                  <DetailSection title='Thông tin'>
                    <DetailInfoList>
                      <DetailInfoRow label='Cập nhật'>{updatedLabel}</DetailInfoRow>
                      {!isPending && (
                        <DetailInfoRow label='Mã phiếu trả POS'>{detail?.returnCode}</DetailInfoRow>
                      )}
                    </DetailInfoList>
                  </DetailSection>
                  <DetailSection title='Nội dung'>
                    <p className='max-w-2xl text-[15px] leading-relaxed whitespace-pre-line'>
                      {detail
                        ? detail.content || '—'
                        : isError
                          ? 'Không tải được nội dung'
                          : 'Đang tải...'}
                    </p>
                  </DetailSection>
                </DetailInfoLayout>
              )
            }
          ]}
        />
      </DetailPanelBody>

      <AlertDialog
        open={confirmAction !== null}
        onOpenChange={(next) => !next && !updateMutation.isPending && setConfirmAction(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {isRejecting ? 'Từ chối yêu cầu?' : `Đánh dấu đã xử lý ${item.code}?`}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {isRejecting
                ? `Yêu cầu ${item.code} sẽ chuyển sang trạng thái đã từ chối và không thể xử lý lại.`
                : 'Nhập mã phiếu trả trên POS nếu đã tạo phiếu. Bỏ trống thì chỉ đánh dấu đã xử lý.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          {!isRejecting && (
            <div className='space-y-2'>
              <Label htmlFor={`pos-code-${item.id}`}>Mã phiếu trả trên POS</Label>
              <Input
                id={`pos-code-${item.id}`}
                value={posCode}
                onChange={(e) => setPosCode(e.target.value)}
                disabled={updateMutation.isPending}
                placeholder='Không bắt buộc'
              />
            </div>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={updateMutation.isPending}>Huỷ</AlertDialogCancel>
            <Button
              variant={isRejecting ? 'destructive' : 'default'}
              isLoading={updateMutation.isPending}
              onClick={isRejecting ? submitReject : submitCreatePosTicket}
            >
              {isRejecting ? 'Từ chối' : 'Đánh dấu đã xử lý'}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <ImageSliderModal
        images={photos.map((photo) => ({ id: String(photo.mediaId), url: photo.url }))}
        initialIndex={viewerIndex ?? 0}
        open={viewerIndex !== null}
        onOpenChange={(o) => {
          if (!o) setViewerIndex(null);
        }}
        title={`Ảnh phiếu ${item.code}`}
      />
    </DetailPanel>
  );
}
