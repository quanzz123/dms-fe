import { mutationOptions } from '@tanstack/react-query';
import { getQueryClient } from '@/lib/query-client';
import { deliveryEmployeeKeys } from '../../delivery/api/queries';
import { salesEmployeeKeys } from '../../sales/api/queries';
import { posSyncKeys } from './queries';
import {
  activateEmployee,
  changeEmployeePassword,
  deactivateEmployee,
  issueEmployeePassword,
  syncPosUsers
} from './service';
import type { ChangeEmployeePasswordPayload } from './types';

export const changeEmployeePasswordMutation = mutationOptions({
  mutationFn: ({ id, values }: { id: string; values: ChangeEmployeePasswordPayload }) =>
    changeEmployeePassword(id, values)
});

// Cấp mật khẩu tạm ngẫu nhiên; kết quả trả về `temporaryPassword` để hiển thị cho người dùng
export const issueEmployeePasswordMutation = mutationOptions({
  mutationFn: (id: string) => issueEmployeePassword(id),
  // Làm mới hồ sơ để `hasPassword` chuyển thành true và ẩn nút cấp mật khẩu
  onSettled: async () => {
    const queryClient = getQueryClient();
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: salesEmployeeKeys.all }),
      queryClient.invalidateQueries({ queryKey: deliveryEmployeeKeys.all })
    ]);
  }
});

// Mỗi role truyền hàm invalidate query key của riêng mình
export function createEmployeeStatusMutations(invalidate: () => Promise<void>) {
  return {
    activate: mutationOptions({
      mutationFn: (id: string) => activateEmployee(id),
      onSettled: invalidate
    }),
    deactivate: mutationOptions({
      mutationFn: (id: string) => deactivateEmployee(id),
      onSettled: invalidate
    })
  };
}

// Sau khi kéo nhân viên từ POS, làm mới cả hai danh sách và mốc đồng bộ lần cuối
export const syncPosUsersMutation = mutationOptions({
  mutationFn: () => syncPosUsers(),
  onSettled: async () => {
    const queryClient = getQueryClient();
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: salesEmployeeKeys.all }),
      queryClient.invalidateQueries({ queryKey: deliveryEmployeeKeys.all }),
      queryClient.invalidateQueries({ queryKey: posSyncKeys.all })
    ]);
  }
});
