import { useMutation, useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { getApiErrorMessage } from '@/lib/api-error';
import { formatDateTime } from '@/shared/utils';
import { syncPosUsersMutation } from '../api/mutations';
import { posSyncStatusQueryOptions } from '../api/queries';

// Nút "Lấy từ POS" (thời điểm đồng bộ gần nhất hiện trong tooltip), cuối thanh lọc trang NV kinh doanh và NV giao hàng
export function EmployeesSyncAction() {
  const syncStatusQuery = useQuery(posSyncStatusQueryOptions());
  const lastReconcile = syncStatusQuery.data?.lastReconcile ?? null;
  const syncMutation = useMutation({
    ...syncPosUsersMutation,
    onSuccess: (summary) => {
      const changes = [
        summary.created > 0 && `${summary.created} mới`,
        summary.updated > 0 && `${summary.updated} cập nhật`,
        summary.deactivated > 0 && `${summary.deactivated} ngưng hoạt động`,
        summary.deleted > 0 && `${summary.deleted} đã xóa`
      ].filter(Boolean);
      toast.success(
        changes.length > 0
          ? `Đã lấy từ POS: ${changes.join(', ')}`
          : 'Đã lấy từ POS: không có thay đổi'
      );
      if (summary.conflicts > 0) toast.warning(`Có ${summary.conflicts} xung đột cần kiểm tra`);
    },
    onError: (error) => toast.error(getApiErrorMessage(error, 'Không thể đồng bộ từ POS'))
  });
  const isSyncing = syncMutation.isPending;

  const button = (
    <Button variant='outline' disabled={isSyncing} onClick={() => syncMutation.mutate()}>
      <Icons.sync className={isSyncing ? 'size-4 animate-spin' : 'size-4'} aria-hidden='true' />
      Lấy từ POS
    </Button>
  );

  if (!lastReconcile?.at) return button;

  // Thời điểm đồng bộ gần nhất nằm trong tooltip để không chiếm chỗ trên thanh công cụ
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        {/* span bọc ngoài: nút bị disable (đang đồng bộ) không nhận hover nên tooltip vẫn hiện được */}
        <span className='inline-flex'>{button}</span>
      </TooltipTrigger>
      <TooltipContent>
        Đồng bộ lần cuối {formatDateTime(lastReconcile.at)}
        {!lastReconcile.ok && ' (lỗi)'}
      </TooltipContent>
    </Tooltip>
  );
}
