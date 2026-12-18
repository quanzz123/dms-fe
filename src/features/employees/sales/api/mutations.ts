import { mutationOptions } from '@tanstack/react-query';
import { getQueryClient } from '@/lib/query-client';
import { createEmployeeStatusMutations } from '@/features/employees/shared/api/mutations';
import { setBulkSalesKpiTargets, setSalesKpiTargets, transferCustomers } from './service';
import { salesEmployeeKeys } from './queries';
import type {
  CustomerTransferPayload,
  SetBulkSalesKpiTargetsPayload,
  SetSalesKpiTargetsPayload
} from './types';

const invalidateSalesEmployees = () =>
  getQueryClient().invalidateQueries({ queryKey: salesEmployeeKeys.all });

export const {
  activate: activateSalesEmployeeMutation,
  deactivate: deactivateSalesEmployeeMutation
} = createEmployeeStatusMutations(invalidateSalesEmployees);

// Chuyển toàn bộ tuyến và khách sang nhân viên khác (POST admin/customer-transfers)
export const transferCustomersMutation = mutationOptions({
  mutationFn: (data: CustomerTransferPayload) => transferCustomers(data),
  onSettled: invalidateSalesEmployees
});

// Đặt cho một nhân viên
export const setSalesKpiTargetsMutation = mutationOptions({
  mutationFn: ({ id, values }: { id: string; values: SetSalesKpiTargetsPayload }) =>
    setSalesKpiTargets(id, values),
  onSettled: invalidateSalesEmployees
});

// Đặt cho nhiều nhân viên bằng một request (PUT admin/kpi/sales/targets)
export const setBulkSalesKpiTargetsMutation = mutationOptions({
  mutationFn: (data: SetBulkSalesKpiTargetsPayload) => setBulkSalesKpiTargets(data),
  onSettled: invalidateSalesEmployees
});
