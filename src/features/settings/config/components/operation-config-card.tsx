import { Fragment, useEffect, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { useAppForm } from '@/components/ui/tanstack-form';
import { SettingsSection } from '../../components/settings-section';
import { OPERATION_CONFIG_GROUPS } from '../constants';
import { FormConfigInlineField } from './config-inline-field';
import { OperationConfigConfirmDialog } from './operation-config-confirm-dialog';
import { getApiErrorMessage } from '@/lib/api-error';
import { updateOperationConfigMutation } from '../api/mutations';
import { operationConfigQueryOptions } from '../api/queries';
import type { OperationConfig } from '../api/types';
import { operationConfigSchema, type OperationConfigFormValues } from '../schemas/operation-config';

const CONTROL_CLASS = 'h-10 text-[15px]';
const FORM_ID = 'operation-config-form';

export function OperationConfigCard() {
  const configQuery = useQuery(operationConfigQueryOptions());

  if (configQuery.isPending) {
    return (
      <SettingsSection title='Cấu hình vận hành'>
        <OperationConfigSkeleton />
      </SettingsSection>
    );
  }

  // Chỉ hiện khung lỗi khi chưa có dữ liệu; refetch nền lỗi thì giữ form để không mất phần đang sửa
  if (configQuery.isLoadingError) {
    return (
      <SettingsSection title='Cấu hình vận hành'>
        <div className='flex min-h-32 flex-col items-center justify-center gap-3 rounded-lg border p-5 text-center'>
          <Icons.warning className='text-destructive size-5' aria-hidden='true' />
          <p className='text-sm font-medium'>Không thể tải cấu hình vận hành</p>
          <Button variant='outline' size='sm' onClick={() => configQuery.refetch()}>
            Thử lại
          </Button>
        </div>
      </SettingsSection>
    );
  }

  return <OperationConfigForm config={configQuery.data} />;
}

const toFormValues = ({
  radiusM,
  maxAccuracyM,
  routeDayCloseTime,
  autoCheckoutMinutes
}: OperationConfig): OperationConfigFormValues => ({
  radiusM,
  maxAccuracyM,
  routeDayCloseTime,
  autoCheckoutMinutes
});

function OperationConfigForm({ config }: { config: OperationConfig }) {
  const updateConfig = useMutation(updateOperationConfigMutation);

  const [pendingValues, setPendingValues] = useState<OperationConfigFormValues | null>(null);

  const form = useAppForm({
    defaultValues: toFormValues(config),
    validators: { onChange: operationConfigSchema, onSubmit: operationConfigSchema },
    // Submit hợp lệ chỉ mở popup xác nhận, việc gọi API nằm ở handleConfirm
    onSubmit: ({ value }) => setPendingValues(value)
  });

  // Cấu hình đổi từ bên ngoài (refetch): nếu người dùng chưa sửa gì thì cập nhật form theo, đang sửa dở thì giữ nguyên
  useEffect(() => {
    const next = toFormValues(config);
    const { values, isDirty } = form.state;
    const changed = (Object.keys(next) as (keyof OperationConfigFormValues)[]).some(
      (key) => values[key] !== next[key]
    );
    if (!isDirty && changed) form.reset(next);
  }, [config, form]);

  const handleConfirm = async () => {
    if (!pendingValues) return;
    try {
      // Chỉ gửi 4 field có trên form
      const updated = await updateConfig.mutateAsync(pendingValues);
      form.reset(toFormValues(updated));
      toast.success('Lưu cấu hình thành công');
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Không thể lưu cấu hình'));
    } finally {
      setPendingValues(null);
    }
  };

  return (
    <SettingsSection
      title='Cấu hình vận hành'
      actions={
        <>
          <form.Subscribe selector={(state) => state.isDirty}>
            {(isDirty) => (
              <Button
                type='button'
                variant='outline'
                disabled={!isDirty}
                onClick={() => form.reset()}
              >
                Hủy thay đổi
              </Button>
            )}
          </form.Subscribe>
          <form.Subscribe
            selector={(state) => state.isDirty && !state.isDefaultValue && state.canSubmit}
          >
            {(canSave) => (
              <Button type='submit' form={FORM_ID} disabled={!canSave}>
                Lưu thay đổi
              </Button>
            )}
          </form.Subscribe>
        </>
      }
    >
      <form.AppForm>
        <form.Form id={FORM_ID} className='flex flex-col gap-4 p-0 md:p-0'>
          {OPERATION_CONFIG_GROUPS.map((group, groupIndex) => (
            <Fragment key={group.label}>
              {groupIndex > 0 && <Separator />}
              <div className='flex flex-col gap-4'>
                <div className='flex flex-col gap-1.5'>
                  <h3 className='text-muted-foreground text-sm font-semibold'>{group.label}</h3>
                  <Separator />
                </div>
                {group.fields.map((field, fieldIndex) => (
                  <Fragment key={field.key}>
                    {fieldIndex > 0 && <Separator />}
                    <FormConfigInlineField
                      name={field.key}
                      label={field.title}
                      description={field.description}
                      type={field.type}
                      min={field.type === 'number' ? 1 : undefined}
                      unit={field.unit}
                      original={config[field.key]}
                      className={CONTROL_CLASS}
                    />
                  </Fragment>
                ))}
              </div>
            </Fragment>
          ))}
        </form.Form>
      </form.AppForm>
      <OperationConfigConfirmDialog
        open={pendingValues !== null}
        current={toFormValues(config)}
        next={pendingValues}
        isPending={updateConfig.isPending}
        onOpenChange={(open) => !open && setPendingValues(null)}
        onConfirm={handleConfirm}
      />
    </SettingsSection>
  );
}

// Giữ chỗ đúng bố cục form: nhãn nhóm, tên và mô tả từng tham số là chữ thật, chỉ ô nhập là khối giữ chỗ
function OperationConfigSkeleton() {
  return (
    <div className='flex flex-col gap-4' aria-busy='true'>
      {OPERATION_CONFIG_GROUPS.map((group, groupIndex) => (
        <Fragment key={group.label}>
          {groupIndex > 0 && <Separator />}
          <div className='flex flex-col gap-4'>
            <h3 className='text-muted-foreground text-sm font-semibold'>{group.label}</h3>
            <Separator />
            {group.fields.map((field, fieldIndex) => (
              <Fragment key={field.key}>
                {fieldIndex > 0 && <Separator />}
                <div className='flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-6'>
                  <div className='min-w-0 flex-1 space-y-1'>
                    <p className='text-sm font-medium'>{field.title}</p>
                    {field.description && (
                      <p className='text-muted-foreground text-sm'>{field.description}</p>
                    )}
                  </div>
                  <Skeleton className='h-10 w-full sm:w-56 sm:shrink-0' />
                </div>
              </Fragment>
            ))}
          </div>
        </Fragment>
      ))}
    </div>
  );
}
