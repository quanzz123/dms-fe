import { useEffect, useRef, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useSearch } from '@tanstack/react-router';
import { toast } from 'sonner';
import { getApiErrorMessage, getApiErrorStatus } from '@/lib/api-error';
import { downloadFile } from '@/shared/utils';
import { exportRouteDaysMutation } from '../api/mutations';
import { excelJobQueryOptions } from '../api/queries';
import {
  DONE_TOAST_MS,
  EXCEL_AUTO_DOWNLOAD_STORAGE_KEY,
  EXCEL_JOB_STATUS,
  type ExcelExportType
} from '../constants';
import type { ExcelJob } from '../api/types';
import type { SaleRoutesSearch } from '../schemas/search';

// localStorage có thể lỗi (cửa sổ ẩn danh, bị chặn) nên mọi thao tác đều bọc try/catch
function readAutoDownloadJobId(): string | undefined {
  try {
    return localStorage.getItem(EXCEL_AUTO_DOWNLOAD_STORAGE_KEY) ?? undefined;
  } catch {
    return undefined;
  }
}

function writeAutoDownloadJobId(jobId: string | undefined) {
  try {
    if (jobId) localStorage.setItem(EXCEL_AUTO_DOWNLOAD_STORAGE_KEY, jobId);
    else localStorage.removeItem(EXCEL_AUTO_DOWNLOAD_STORAGE_KEY);
  } catch {
    // Bỏ qua: không lưu được thì chỉ mất việc tự tải sau khi tải lại trang
  }
}

// Nội dung tiến độ của toast: số dòng đã ghi trên tổng số dòng ước tính
function getProgressText(job: ExcelJob) {
  if (job.progress == null) return 'Đang chờ xử lý...';
  const written = `Đã ghi ${job.progress}${job.estimatedRows != null ? `/${job.estimatedRows}` : ''} dòng`;
  if (!job.estimatedRows) return written;
  const percent = Math.min(100, Math.round((job.progress / job.estimatedRows) * 100));
  return `${written} (${percent}%)`;
}

// Xuất Excel theo bộ lọc hiện tại trên URL: tạo job, hiện toast tiến độ, xong thì tự tải file
export function useRouteExport() {
  const search = useSearch({ strict: false }) as Partial<SaleRoutesSearch>;
  // Việc đang chờ tự tải từ lần trước (còn trong localStorage sau khi tải lại trang)
  const [storedJobId] = useState(readAutoDownloadJobId);
  const [jobId, setJobId] = useState<string | undefined>(storedJobId);
  // jobId của việc cần tự tải file khi xong: do nút xuất tạo, lưu thêm vào localStorage để không mất khi reload
  const autoDownloadJobIdRef = useRef<string | undefined>(storedJobId);
  const clearAutoDownload = () => {
    autoDownloadJobIdRef.current = undefined;
    writeAutoDownloadJobId(undefined);
  };

  const mutation = useMutation(exportRouteDaysMutation);

  const {
    data: job,
    isError: isJobError,
    error: jobError,
    errorUpdatedAt,
    refetch
  } = useQuery(excelJobQueryOptions(jobId));

  const isRunning =
    job?.status !== EXCEL_JOB_STATUS.DONE && job?.status !== EXCEL_JOB_STATUS.FAILED;

  useEffect(() => {
    if (!jobId) return;
    if (isJobError) {
      // Backend không còn việc này (hết hạn hoặc đã xoá): bỏ theo dõi, không thử lại
      if (getApiErrorStatus(jobError) === 404) {
        if (autoDownloadJobIdRef.current === jobId) clearAutoDownload();
        toast.dismiss(jobId);
        toast.error('Không tìm thấy việc xuất file', { id: `${jobId}-error` });
        setJobId(undefined);
        return;
      }
      // Lỗi mạng: giữ nguyên jobId và cờ tự tải để thử hỏi lại đúng việc đang chạy
      toast.error('Không kiểm tra được trạng thái xuất file', {
        id: jobId,
        duration: DONE_TOAST_MS,
        action: {
          label: 'Thử lại',
          onClick: () => refetch()
        }
      });
      return;
    }
    if (!job) return;

    if (job.status === EXCEL_JOB_STATUS.DONE) {
      const { fileUrl, fileName } = job;
      const shouldAutoDownload = autoDownloadJobIdRef.current === jobId;
      // Xong là xoá cờ tự tải để không tải lại ở lần sau
      if (shouldAutoDownload) clearAutoDownload();
      if (!fileUrl) {
        toast.dismiss(jobId);
        toast.error('Xuất xong nhưng thiếu đường dẫn tải file, vui lòng thử lại', {
          id: `${jobId}-error`
        });
        return;
      }
      // Xong thì đóng luôn toast tiến độ, file được tải thẳng nên không cần toast thành công
      toast.dismiss(jobId);
      // Việc do nút xuất tạo ra thì tự tải file ngay khi xong (kể cả sau khi tải lại trang)
      if (shouldAutoDownload) downloadFile(fileUrl, fileName);
    } else if (job.status === EXCEL_JOB_STATUS.FAILED) {
      if (autoDownloadJobIdRef.current === jobId) clearAutoDownload();
      toast.dismiss(jobId);
      toast.error(job.errorMessage ?? 'Xuất file thất bại', { id: `${jobId}-error` });
    } else {
      // Đang chờ hoặc đang xử lý: cập nhật toast tiến độ (cùng id nên thay vì tạo toast mới)
      toast.loading('Đang xuất file...', {
        id: jobId,
        description: getProgressText(job),
        duration: Infinity
      });
    }
  }, [job, jobId, isJobError, errorUpdatedAt, refetch]);

  const exportFile = (type: ExcelExportType) => {
    mutation.mutate(
      {
        type,
        search: search.search,
        status: search.status,
        from: search.from,
        to: search.to,
        saleUserId: search.saleUserId ? Number(search.saleUserId) : undefined
      },
      {
        onSuccess: (res) => {
          autoDownloadJobIdRef.current = res.jobId;
          writeAutoDownloadJobId(res.jobId);
          setJobId(res.jobId);
          // Hiện toast ngay, không chờ lần hỏi trạng thái đầu tiên
          toast.loading('Đang xuất file...', {
            id: res.jobId,
            description: 'Đang chờ xử lý...',
            duration: Infinity
          });
        },
        onError: (error) => toast.error(getApiErrorMessage(error, 'Không thể xuất file'))
      }
    );
  };

  // Đang hỏi lỗi thì mở lại nút để người dùng chọn thử lại hoặc xuất mới
  const isExporting = mutation.isPending || (!!jobId && isRunning && !isJobError);

  return { exportFile, isExporting };
}
