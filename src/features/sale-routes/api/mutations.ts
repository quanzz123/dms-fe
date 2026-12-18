import { mutationOptions, type QueryClient } from '@tanstack/react-query';
import { salesRouteKeys } from './queries';
import { applyVisitLocation, createRouteDaysExport, reviewVisit } from './service';
import type { ExportRouteDaysPayload, ReviewVisitPayload } from './types';

// Không đổi dữ liệu hiển thị nên không cần invalidate
export const exportRouteDaysMutation = mutationOptions({
  mutationFn: (payload: ExportRouteDaysPayload) => createRouteDaysExport(payload)
});

export const reviewVisitMutation = (queryClient: QueryClient) =>
  mutationOptions({
    mutationFn: ({ visitId, values }: { visitId: number | string; values: ReviewVisitPayload }) =>
      reviewVisit(visitId, values),
    // Làm mới chi tiết tuyến để cập nhật cột/thẻ đánh giá
    onSuccess: () => queryClient.invalidateQueries({ queryKey: salesRouteKeys.details() })
  });

export const applyVisitLocationMutation = (queryClient: QueryClient) =>
  mutationOptions({
    mutationFn: (visitId: number | string) => applyVisitLocation(visitId),
    // Làm mới chi tiết tuyến để cập nhật toạ độ khách hàng
    onSuccess: () => queryClient.invalidateQueries({ queryKey: salesRouteKeys.details() })
  });
