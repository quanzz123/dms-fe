import * as z from 'zod';

const PASSWORD_MIN_LENGTH = 8;
// Số điện thoại: bắt đầu bằng 0 và đủ 10 số
const PHONE_REGEX = /^0\d{9}$/;
const PASSWORD_MISMATCH_MESSAGE = 'Mật khẩu xác nhận chưa khớp';

const profileShape = {
  fullName: z.string().trim().min(1, 'Vui lòng nhập họ tên').max(100, 'Họ tên không quá 100 ký tự'),
  email: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập email')
    .pipe(z.email('Vui lòng nhập email hợp lệ')),
  // Không bắt buộc: để trống vẫn tạo/cập nhật được, nhưng đã nhập thì phải đúng định dạng
  phoneNumber: z
    .string()
    .trim()
    .refine((value) => value === '' || PHONE_REGEX.test(value), 'Số điện thoại không hợp lệ')
};

export const createCmsAccountSchema = z
  .object({
    ...profileShape,
    password: z
      .string()

      .min(PASSWORD_MIN_LENGTH, `Mật khẩu phải có ít nhất ${PASSWORD_MIN_LENGTH} ký tự`),
    confirmPassword: z.string().min(1, 'Vui lòng nhập lại mật khẩu')
  })
  .refine((values) => !values.confirmPassword || values.password === values.confirmPassword, {
    path: ['confirmPassword'],
    message: PASSWORD_MISMATCH_MESSAGE
  });

// Đổi mật khẩu là tuỳ chọn: để trống ô "Mật khẩu mới" thì chỉ cập nhật thông tin.
// Khi nhập mật khẩu mới thì phải nhập lại để xác nhận; tự đổi mật khẩu của chính mình
// (`requireCurrentPassword`) thì phải nhập thêm mật khẩu hiện tại.
export function createUpdateCmsAccountSchema({
  requireCurrentPassword
}: {
  requireCurrentPassword: boolean;
}) {
  return (
    z
      .object({
        ...profileShape,
        currentPassword: z.string(),
        password: z
          .string()
          .refine(
            (value) => value === '' || value.length >= PASSWORD_MIN_LENGTH,
            `Mật khẩu phải có ít nhất ${PASSWORD_MIN_LENGTH} ký tự`
          ),
        confirmPassword: z.string()
      })
      // Đã nhập mật khẩu hiện tại hoặc xác nhận mà bỏ trống mật khẩu mới thì báo lỗi, tránh lưu mà không đổi gì
      .refine(
        (values) =>
          values.password !== '' ||
          (values.currentPassword === '' && values.confirmPassword === ''),
        { path: ['password'], message: 'Vui lòng nhập mật khẩu mới' }
      )
      .refine((values) => values.password === '' || values.confirmPassword !== '', {
        path: ['confirmPassword'],
        message: 'Vui lòng nhập lại mật khẩu mới'
      })
      .refine((values) => !values.confirmPassword || values.password === values.confirmPassword, {
        path: ['confirmPassword'],
        message: PASSWORD_MISMATCH_MESSAGE
      })
      .refine(
        (values) =>
          !requireCurrentPassword || values.password === '' || values.currentPassword !== '',
        {
          path: ['currentPassword'],
          message: 'Vui lòng nhập mật khẩu hiện tại'
        }
      )
  );
}

export type CmsAccountFormValues = z.infer<typeof createCmsAccountSchema>;

export type UpdateCmsAccountFormValues = z.infer<ReturnType<typeof createUpdateCmsAccountSchema>>;
