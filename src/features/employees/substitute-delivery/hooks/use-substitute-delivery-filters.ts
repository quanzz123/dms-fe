import { useNavigate, useSearch } from '@tanstack/react-router';
import type { DelegationStatus } from '@/constants';
import type { EmployeesSearch } from '@/features/employees/schemas/search';

// Dùng chung cho các trang con của /employees: điều hướng tại trang hiện tại (không đặt `from`,
// vì `from: '/employees'` sẽ đưa về trang cha)
type EmployeesNavigate = (opts: {
  replace?: boolean;
  search: (prev: Record<string, unknown>) => Record<string, unknown>;
}) => Promise<void>;

// Bộ lọc tab Giao thay lưu trên URL (search params của các trang /employees/*).
// Giá trị mặc định (tất cả) được bỏ khỏi URL.
export function useSubstituteDeliveryFilters() {
  const search = useSearch({ strict: false }) as Partial<EmployeesSearch>;
  const navigate = useNavigate() as EmployeesNavigate;

  const status = search.delegationStatus;
  const keyword = search.search;
  const fromDate = search.fromDate;
  const toDate = search.toDate;
  const absentUserId = search.absentUserId;

  const setStatus = (next: DelegationStatus | undefined) => {
    void navigate({
      replace: true,
      // Đổi bộ lọc thì quay về trang 1
      search: (prev) => ({ ...prev, delegationStatus: next, page: undefined })
    });
  };

  const setKeyword = (next: string | undefined) => {
    void navigate({
      replace: true,
      search: (prev) => ({ ...prev, search: next || undefined, page: undefined })
    });
  };

  // Dạng YYYY-MM-DD; bỏ trống cả hai để xóa lọc ngày
  const setDateRange = (range: { fromDate?: string; toDate?: string }) => {
    void navigate({
      replace: true,
      search: (prev) => ({ ...prev, ...range, page: undefined })
    });
  };

  const reset = () => {
    void navigate({
      replace: true,
      search: (prev) => ({
        ...prev,
        delegationStatus: undefined,
        search: undefined,
        fromDate: undefined,
        toDate: undefined,
        absentUserId: undefined,
        page: undefined
      })
    });
  };

  return {
    status,
    setStatus,
    keyword,
    setKeyword,
    fromDate,
    toDate,
    setDateRange,
    absentUserId,
    reset
  };
}
