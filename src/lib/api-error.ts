import { isAxiosError } from 'axios';

const GENERIC_API_MESSAGES: Record<string, string> = {
  'Invalid input': 'Dữ liệu không hợp lệ. Vui lòng kiểm tra lại thông tin.'
};

const STATUS_MESSAGES: Record<number, string> = {
  403: 'Bạn không có quyền thực hiện thao tác này.',
  404: 'Không tìm thấy dữ liệu hoặc chức năng yêu cầu.',
  500: 'Lỗi máy chủ. Vui lòng thử lại sau.'
};

function translateApiMessage(message: string) {
  return GENERIC_API_MESSAGES[message] ?? message;
}

export function getApiErrorCode(error: unknown) {
  if (!isAxiosError(error)) return undefined;

  const data = error.response?.data;
  if (!data || typeof data !== 'object') return undefined;

  const nestedError = (data as Record<string, unknown>).error;
  if (!nestedError || typeof nestedError !== 'object') return undefined;

  const code = (nestedError as Record<string, unknown>).code;
  return typeof code === 'string' ? code : undefined;
}

// Mã HTTP của response lỗi (undefined khi không nhận được response, ví dụ mất mạng)
export function getApiErrorStatus(error: unknown) {
  return isAxiosError(error) ? error.response?.status : undefined;
}

// Số giây phải chờ trước khi thử lại (ví dụ tài khoản bị khoá tạm thời)
export function getApiRetryAfterSeconds(error: unknown) {
  if (!isAxiosError(error)) return undefined;

  const seconds = (
    error.response?.data as { error?: { detail?: { retryAfterSeconds?: unknown } } } | undefined
  )?.error?.detail?.retryAfterSeconds;
  return typeof seconds === 'number' ? seconds : undefined;
}

type ValidationConstraint = { field: string; messages: string[] };

// Chi tiết lỗi validation theo từng trường (COMMON_VALIDATION_ERROR)
function getValidationConstraints(data: unknown): ValidationConstraint[] {
  return (
    (data as { error?: { detail?: { constraints?: ValidationConstraint[] } } } | undefined)?.error
      ?.detail?.constraints ?? []
  );
}

export function getApiErrorMessage(error: unknown, fallback = 'Đã xảy ra lỗi') {
  if (isAxiosError(error)) {
    // Không nhận được response: mất mạng hoặc quá thời gian chờ
    if (!error.response) {
      if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
        return 'Hết thời gian chờ. Vui lòng thử lại.';
      }
      if (error.code === 'ERR_NETWORK') {
        return 'Không thể kết nối máy chủ. Vui lòng kiểm tra mạng.';
      }
    }

    // Lỗi do framework (route không tồn tại, lỗi server chung) có message tiếng Anh: dùng câu theo mã HTTP
    const status = error.response?.status;
    const code = getApiErrorCode(error);
    if (code?.startsWith('HTTP_') && status && STATUS_MESSAGES[status]) {
      return STATUS_MESSAGES[status];
    }

    // Lỗi validation: hiện chi tiết từng trường
    const validationMessages = getValidationConstraints(error.response?.data).flatMap(
      (constraint) => constraint.messages
    );
    if (validationMessages.length) {
      return validationMessages
        .map((message) => (message.endsWith('.') ? message : `${message}.`))
        .join(' ');
    }

    const data = error.response?.data;

    if (data && typeof data === 'object') {
      const payload = data as Record<string, unknown>;
      const nestedError = payload.error;
      const message =
        payload.message ??
        (nestedError && typeof nestedError === 'object'
          ? (nestedError as Record<string, unknown>).message
          : nestedError);
      if (typeof message === 'string' && message.length > 0) return translateApiMessage(message);
    }

    if (status && STATUS_MESSAGES[status]) return STATUS_MESSAGES[status];

    if (error.message) return error.message;
  }

  if (error instanceof Error && error.message) return error.message;

  return fallback;
}
