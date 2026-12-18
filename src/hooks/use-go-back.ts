import { useCanGoBack, useRouter } from '@tanstack/react-router';

/**
 * Trả về hàm quay lại trang trước: có lịch sử thì lùi lại (giữ nguyên URL cũ, không thêm mục mới
 * nên không tạo vòng lặp giữa các trang), không có (mở thẳng link) thì chạy `fallback`.
 */
export function useGoBack(fallback: () => void) {
  const router = useRouter();
  const canGoBack = useCanGoBack();

  return () => {
    if (canGoBack) {
      router.history.back();
      return;
    }
    fallback();
  };
}
