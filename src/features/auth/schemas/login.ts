import * as z from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email({ message: 'Vui lòng nhập email hợp lệ' }),
  password: z.string().min(8, { message: 'Mật khẩu phải có ít nhất 8 ký tự' })
});

export type LoginFormValues = z.infer<typeof loginSchema>;
