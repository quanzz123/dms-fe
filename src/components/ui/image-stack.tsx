import { useState } from 'react';
import { ImageSliderModal, type SliderImage } from '@/components/ui/image-slider-modal';
import { Icons } from '@/components/icons';

// Ảnh đại diện đứng trước nội dung cột đầu của bảng (thay cho cột ảnh riêng):
// ảnh đầu tiên, góc có số ảnh khi nhiều hơn 1; không có ảnh thì giữ ô trống để chữ các dòng thẳng hàng.
// Bấm vào ảnh mở ImageSliderModal, không mở/đóng dòng.
export function ImageThumb({
  images,
  title = 'Xem ảnh'
}: {
  images: SliderImage[];
  title?: string;
}) {
  const [open, setOpen] = useState(false);
  const [first] = images;

  if (!first) {
    return (
      <span
        className='bg-muted text-muted-foreground/60 flex size-10 shrink-0 items-center justify-center rounded-md'
        aria-hidden='true'
      >
        <Icons.media className='size-4' />
      </span>
    );
  }

  return (
    <div className='shrink-0' data-row-click-ignore>
      <button
        type='button'
        onClick={() => setOpen(true)}
        aria-label={`${title} (${images.length} ảnh)`}
        className='relative block size-10 cursor-pointer'
      >
        <img src={first.url} alt='' className='size-10 rounded-md border object-cover' />
        {images.length > 1 && (
          <span className='bg-foreground/75 text-background absolute -right-1.5 -bottom-1.5 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[11px] font-semibold tabular-nums'>
            {images.length}
          </span>
        )}
      </button>
      <ImageSliderModal
        images={images}
        initialIndex={0}
        open={open}
        onOpenChange={setOpen}
        title={title}
      />
    </div>
  );
}
