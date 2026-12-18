import { useEffect, useRef, useState } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';

export interface SliderImage {
  id: string;
  url: string;
  time?: string;
}

interface ImageSliderModalProps {
  images: SliderImage[];
  initialIndex?: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 4;
const ZOOM_STEP = 0.5;

const clampZoom = (value: number) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, value));

const ICON_BUTTON =
  'flex size-10 items-center justify-center rounded-full text-white transition hover:bg-white/15 disabled:opacity-40 disabled:hover:bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white';

const NAV_BUTTON =
  'absolute top-1/2 z-20 flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white';

// Xem ảnh toàn màn hình: nền đen trong suốt, ảnh chiếm trọn màn hình (giống trình xem ảnh của Facebook).
// Bấm vào vùng trống quanh ảnh hoặc Esc để đóng; ← → chuyển ảnh; cuộn chuột, +/- hoặc bấm đúp để phóng to.
export function ImageSliderModal({
  images,
  initialIndex = 0,
  open,
  onOpenChange,
  title = 'Xem ảnh'
}: ImageSliderModalProps) {
  const [index, setIndex] = useState(initialIndex);
  const [zoom, setZoom] = useState(MIN_ZOOM);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStart = useRef<{ x: number; y: number; offsetX: number; offsetY: number } | null>(null);
  // Phân biệt kéo ảnh với bấm để đóng
  const moved = useRef(false);
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const count = images.length;

  const resetZoom = () => {
    setZoom(MIN_ZOOM);
    setOffset({ x: 0, y: 0 });
  };

  const changeZoom = (next: number) => {
    const value = clampZoom(next);
    setZoom(value);
    if (value === MIN_ZOOM) setOffset({ x: 0, y: 0 });
  };

  useEffect(() => {
    if (open) setIndex(initialIndex);
  }, [open, initialIndex]);

  // Về mức gốc khi đổi ảnh hoặc mở lại
  useEffect(() => {
    setZoom(MIN_ZOOM);
    setOffset({ x: 0, y: 0 });
  }, [index, open]);

  // Giữ ảnh thu nhỏ đang chọn luôn nằm trong vùng nhìn thấy
  useEffect(() => {
    if (!open) return;
    thumbRefs.current[index]?.scrollIntoView({
      behavior: 'smooth',
      inline: 'center',
      block: 'nearest'
    });
  }, [index, open]);

  if (count === 0) return null;

  const current = images[index] ?? images[0];

  const goPrev = () => setIndex((i) => (i - 1 + count) % count);
  const goNext = () => setIndex((i) => (i + 1) % count);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    } else if (e.key === '+' || e.key === '=') {
      e.preventDefault();
      changeZoom(zoom + ZOOM_STEP);
    } else if (e.key === '-') {
      e.preventDefault();
      changeZoom(zoom - ZOOM_STEP);
    } else if (e.key === '0') {
      e.preventDefault();
      resetZoom();
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    changeZoom(zoom + (e.deltaY < 0 ? ZOOM_STEP : -ZOOM_STEP) / 2);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    moved.current = false;
    if (zoom === MIN_ZOOM) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStart.current = { x: e.clientX, y: e.clientY, offsetX: offset.x, offsetY: offset.y };
    setDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const start = dragStart.current;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) + Math.abs(dy) > 3) moved.current = true;
    setOffset({ x: start.offsetX + dx, y: start.offsetY + dy });
  };

  const handlePointerUp = () => {
    dragStart.current = null;
    setDragging(false);
  };

  // Bấm vào vùng trống (không phải đang kéo, không phóng to) thì đóng
  const handleBackdropClick = () => {
    if (!moved.current && zoom === MIN_ZOOM) onOpenChange(false);
  };

  const stopPointer = {
    onPointerDown: (e: React.PointerEvent) => e.stopPropagation(),
    onDoubleClick: (e: React.MouseEvent) => e.stopPropagation()
  };

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay
          data-slot='dialog-overlay'
          className='data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-50 bg-black/90'
        />
        <DialogPrimitive.Content
          data-slot='dialog-content'
          aria-describedby={undefined}
          className='data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-50 flex flex-col text-white outline-none'
          onKeyDown={handleKeyDown}
        >
          {/* Thanh trên: tiêu đề, bộ đếm, phóng to/thu nhỏ, đóng */}
          <div className='absolute inset-x-0 top-0 z-30 flex items-center gap-3 bg-gradient-to-b from-black/70 to-transparent px-4 py-3'>
            <div className='min-w-0 flex-1'>
              <DialogPrimitive.Title className='truncate text-sm font-semibold'>
                {title}
              </DialogPrimitive.Title>
              {current.time && <p className='text-xs text-white/60'>Chụp lúc {current.time}</p>}
            </div>
            {count > 1 && (
              <span className='text-sm text-white/80 tabular-nums'>
                {index + 1} / {count}
              </span>
            )}
            <div className='flex items-center'>
              <button
                type='button'
                title='Thu nhỏ'
                className={ICON_BUTTON}
                disabled={zoom <= MIN_ZOOM}
                onClick={() => changeZoom(zoom - ZOOM_STEP)}
              >
                <Icons.zoomOut className='size-5' />
              </button>
              <button
                type='button'
                title='Phóng to'
                className={ICON_BUTTON}
                disabled={zoom >= MAX_ZOOM}
                onClick={() => changeZoom(zoom + ZOOM_STEP)}
              >
                <Icons.zoomIn className='size-5' />
              </button>
              <DialogPrimitive.Close className={ICON_BUTTON} title='Đóng (Esc)'>
                <Icons.close className='size-6' />
                <span className='sr-only'>Đóng</span>
              </DialogPrimitive.Close>
            </div>
          </div>

          {/* Ảnh chiếm trọn màn hình */}
          <div
            className={cn(
              'relative flex min-h-0 flex-1 items-center justify-center overflow-hidden',
              zoom > MIN_ZOOM && (dragging ? 'cursor-grabbing' : 'cursor-grab')
            )}
            onWheel={handleWheel}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onDoubleClick={() => (zoom === MIN_ZOOM ? changeZoom(2) : resetZoom())}
          >
            {/* Vùng trống quanh ảnh: bấm để đóng (không tính khi vừa kéo ảnh) */}
            <button
              type='button'
              tabIndex={-1}
              aria-label='Đóng'
              className='absolute inset-0 cursor-default'
              onClick={handleBackdropClick}
            />
            <img
              key={current.id}
              src={current.url}
              alt={`Ảnh ${index + 1}`}
              draggable={false}
              style={{
                transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
                transition: dragging ? 'none' : 'transform 150ms ease-out'
              }}
              className='relative max-h-full max-w-full object-contain select-none'
            />

            {count > 1 && (
              <>
                <button
                  type='button'
                  onClick={goPrev}
                  {...stopPointer}
                  title='Ảnh trước (←)'
                  className={cn(NAV_BUTTON, 'left-4')}
                >
                  <Icons.chevronLeft className='size-6' />
                </button>
                <button
                  type='button'
                  onClick={goNext}
                  {...stopPointer}
                  title='Ảnh sau (→)'
                  className={cn(NAV_BUTTON, 'right-4')}
                >
                  <Icons.chevronRight className='size-6' />
                </button>
              </>
            )}
          </div>

          {/* Dải ảnh thu nhỏ */}
          {count > 1 && (
            <div className='shrink-0 overflow-x-auto px-4 py-3'>
              {/* w-max + mx-auto: căn giữa khi ít ảnh, vẫn cuộn được từ ảnh đầu khi nhiều ảnh */}
              <div className='mx-auto flex w-max gap-2'>
                {images.map((img, idx) => (
                  <button
                    key={img.id}
                    ref={(el) => {
                      thumbRefs.current[idx] = el;
                    }}
                    type='button'
                    onClick={() => setIndex(idx)}
                    title={`Xem ảnh ${idx + 1}`}
                    className={cn(
                      'size-14 shrink-0 overflow-hidden rounded-md ring-2 transition',
                      idx === index ? 'ring-white' : 'opacity-50 ring-transparent hover:opacity-100'
                    )}
                  >
                    <img
                      src={img.url}
                      alt={`Ảnh thu nhỏ ${idx + 1}`}
                      className='size-full object-cover'
                    />
                  </button>
                ))}
              </div>
            </div>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
