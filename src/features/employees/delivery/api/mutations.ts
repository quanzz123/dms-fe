import { getQueryClient } from '@/lib/query-client';
import { createEmployeeStatusMutations } from '@/features/employees/shared/api/mutations';
import { deliveryEmployeeKeys } from './queries';

const invalidateDeliveryEmployees = () =>
  getQueryClient().invalidateQueries({ queryKey: deliveryEmployeeKeys.all });

export const {
  activate: activateDeliveryEmployeeMutation,
  deactivate: deactivateDeliveryEmployeeMutation
} = createEmployeeStatusMutations(invalidateDeliveryEmployees);
