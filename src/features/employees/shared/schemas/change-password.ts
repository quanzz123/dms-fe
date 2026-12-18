import * as z from 'zod';

const PASSWORD_MIN_LENGTH = 8;

export const changePasswordSchema = z
  .object({
    password: z
      .string()
      .min(1, 'Vui lòng nhập mật khẩu mới')
      .min(PASSWORD_MIN_LENGTH, `Mật khẩu phải có ít nhất ${PASSWORD_MIN_LENGTH} ký tự`),
    confirmPassword: z.string().min(1, 'Vui lòng nhập lại mật khẩu mới')
  })
  .refine((values) => !values.confirmPassword || values.password === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Mật khẩu xác nhận chưa khớp'
  });

export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;
