// Loại file xuất Excel tuyến đi
export const EXCEL_EXPORT_TYPE = { SUMMARY: 'summary', DETAIL: 'detail' } as const;
export type ExcelExportType = (typeof EXCEL_EXPORT_TYPE)[keyof typeof EXCEL_EXPORT_TYPE];

// Khoảng chờ (ms) giữa hai lần hỏi trạng thái việc xuất Excel khi chưa done/failed
export const EXCEL_JOB_POLL_MS = 1500;

// Thời gian (ms) toast kết quả xuất Excel (có nút "Tải xuống"/"Thử lại") còn hiển thị
export const DONE_TOAST_MS = 30_000;

// Khoá localStorage lưu jobId việc xuất cần tự tải file khi xong (xoá khi done, failed hoặc không còn)
export const EXCEL_AUTO_DOWNLOAD_STORAGE_KEY = 'sale-routes:excel-auto-download-job';

// Trạng thái việc xuất Excel
export const EXCEL_JOB_STATUS = {
  QUEUED: 'queued',
  PROCESSING: 'processing',
  DONE: 'done',
  FAILED: 'failed'
} as const;
export type ExcelJobStatus = (typeof EXCEL_JOB_STATUS)[keyof typeof EXCEL_JOB_STATUS];
