import { useEffect, useRef, useState } from 'react';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAppForm } from '@/components/ui/tanstack-form';
import { scrollToFirstError } from '@/components/ui/form-context';
import { getApiErrorCode, getApiErrorMessage, getApiRetryAfterSeconds } from '@/lib/api-error';
import { useMutation } from '@tanstack/react-query';
import { useRouter } from '@tanstack/react-router';
import { toast } from 'sonner';
import { loginMutation } from '../api/mutations';
import { loginSchema } from '../schemas/login';

export default function UserAuthForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);
  // Lúc nhận lỗi đăng nhập gần nhất, làm mốc cho đếm ngược
  const [errorAt, setErrorAt] = useState(0);
  const login = useMutation({
    ...loginMutation,
    onSuccess: () => {
      toast.success('Đăng nhập thành công');
      router.navigate({ to: '/overview' });
    },
    onError: () => {
      setErrorAt(Date.now());
      // Input bị disabled khi đang gửi, nên chờ render xong mới focus được
      requestAnimationFrame(() => emailRef.current?.focus());
    }
  });

  const isLocked = getApiErrorCode(login.error) === 'AUTH_016';
  const retryAfterSeconds = getApiRetryAfterSeconds(login.error);
  // Thời điểm hết khoá, tính từ lúc nhận lỗi; thiếu retryAfterSeconds thì mặc định 60 giây
  const lockedUntil = isLocked ? errorAt + (retryAfterSeconds ?? 60) * 1000 : 0;
  const [now, setNow] = useState(() => Date.now());
  const remainingSeconds = isLocked ? Math.max(0, Math.ceil((lockedUntil - now) / 1000)) : 0;
  const isCoolingDown = remainingSeconds > 0;

  // Đếm ngược mỗi giây trong lúc bị khoá, hết giờ thì xoá thông báo lỗi
  useEffect(() => {
    if (!isLocked) return;
    setNow(Date.now());
    const timer = setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (current >= lockedUntil) {
        clearInterval(timer);
        login.reset();
      }
    }, 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLocked, lockedUntil]);

  const formatCountdown = (seconds: number) =>
    `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

  // Giữ nguyên thông báo của backend, khi bị khoá thì thêm đồng hồ đếm ngược
  const apiErrorMessage = getApiErrorMessage(login.error, 'Đăng nhập thất bại');
  const loginErrorMessage = isCoolingDown
    ? `${apiErrorMessage} (${formatCountdown(remainingSeconds)})`
    : apiErrorMessage;

  const form = useAppForm({
    defaultValues: {
      email: '',
      password: ''
    },
    validators: {
      onSubmit: loginSchema
    },
    onSubmit: ({ value }) => {
      login.mutate({ ...value, email: value.email.trim() });
    },
    onSubmitInvalid: () => scrollToFirstError()
  });

  return (
    <form.AppForm>
      <form.Form className='w-full space-y-4'>
        {login.isError && (
          <div className='flex items-center gap-2 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700'>
            <Icons.info className='size-4 shrink-0' />
            {loginErrorMessage}
          </div>
        )}
        <form.AppField
          name='email'
          children={(field) => (
            <field.FieldSet>
              <field.Field>
                <field.FieldLabel htmlFor={field.name}>Email</field.FieldLabel>
                <Input
                  ref={emailRef}
                  id={field.name}
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder='Nhập email của bạn...'
                  disabled={login.isPending}
                  aria-invalid={field.state.meta.isTouched && !field.state.meta.isValid}
                />
              </field.Field>
              <field.FieldError />
            </field.FieldSet>
          )}
        />
        <form.AppField
          name='password'
          children={(field) => (
            <field.FieldSet>
              <field.Field>
                <field.FieldLabel htmlFor={field.name}>Mật khẩu</field.FieldLabel>
                <div className='relative'>
                  <Input
                    id={field.name}
                    name={field.name}
                    type={showPassword ? 'text' : 'password'}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    placeholder='Nhập mật khẩu của bạn...'
                    disabled={login.isPending}
                    aria-invalid={field.state.meta.isTouched && !field.state.meta.isValid}
                    className='pr-12'
                  />
                  <button
                    type='button'
                    onClick={() => setShowPassword((prev) => !prev)}
                    disabled={login.isPending}
                    aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                    className='text-muted-foreground hover:text-foreground absolute inset-y-0 right-3 flex items-center'
                  >
                    {showPassword ? (
                      <Icons.eyeOff className='size-4' />
                    ) : (
                      <Icons.eye className='size-4' />
                    )}
                  </button>
                </div>
              </field.Field>
              <field.FieldError />
            </field.FieldSet>
          )}
        />
        <Button
          isLoading={login.isPending}
          disabled={isCoolingDown}
          size='lg'
          className='mt-2 w-full'
          type='submit'
        >
          Đăng nhập
        </Button>
      </form.Form>
    </form.AppForm>
  );
}
