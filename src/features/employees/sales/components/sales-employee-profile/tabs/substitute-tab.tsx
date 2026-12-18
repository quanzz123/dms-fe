import { useState } from 'react';
import type { PaginationState } from '@tanstack/react-table';
import { useQuery } from '@tanstack/react-query';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { delegationsQueryOptions } from '@/features/employees/substitute-delivery/api/queries';
import {
  EMPTY_RESPONSE as EMPTY_DELEGATIONS,
  SubstituteDeliveriesTableContent
} from '@/features/employees/substitute-delivery/components/substitute-deliveries-table';
import type { SalesEmployee } from '../../../api/types';

interface SubstituteTabProps {
  employee: SalesEmployee;
}

export function SubstituteTab({ employee }: SubstituteTabProps) {
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10
  });

  const absentUserId = employee.id;

  const delegationsQuery = useQuery(
    delegationsQueryOptions({
      page: pagination.pageIndex + 1,
      pageSize: pagination.pageSize,
      absentUserId
    })
  );

  return (
    // Không bọc khung hay đặt tiêu đề: bảng ngay dưới thanh tab đã đủ nghĩa
    <div>
      {delegationsQuery.isError ? (
        <div className='flex min-h-64 flex-col items-center justify-center gap-3 rounded-lg border bg-card p-6 text-center'>
          <Icons.warning className='text-destructive size-6' aria-hidden='true' />
          <div>
            <p className='font-medium'>Không thể tải danh sách giao thay</p>
            <p className='text-muted-foreground mt-1 text-sm'>
              Vui lòng kiểm tra kết nối và thử lại.
            </p>
          </div>
          <Button variant='outline' size='sm' onClick={() => delegationsQuery.refetch()}>
            Thử lại
          </Button>
        </div>
      ) : (
        <SubstituteDeliveriesTableContent
          fitContent
          data={delegationsQuery.data ?? EMPTY_DELEGATIONS}
          isLoading={delegationsQuery.isPending}
          pagination={pagination}
          onPaginationChange={setPagination}
          hideAbsentUser
        />
      )}
    </div>
  );
}
