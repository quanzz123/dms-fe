import type { DeliveryEmployee } from '../../../api/types';

// TODO: thống kê giao hàng sẽ được làm ở bước sau
export function StatisticalTab(_props: { employee: DeliveryEmployee }) {
  return (
    <section className='text-muted-foreground flex min-h-48 items-center justify-center rounded-lg border border-border bg-card p-4 text-sm'>
      Đang cập nhật
    </section>
  );
}
