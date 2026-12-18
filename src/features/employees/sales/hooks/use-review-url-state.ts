import { useState } from 'react';
import type { PaginationState } from '@tanstack/react-table';
import {
  createDefaultReviewFilter,
  type ReviewFilter
} from '../components/sales-employee-profile/review-toolbar';

const DEFAULT_PAGE_SIZE = 10;

// Mức đánh giá, kỳ và phân trang của tab Đánh giá (giữ trong state của panel chi tiết nhân viên)
export function useReviewUrlState() {
  const [filter, setFilterState] = useState<ReviewFilter>(createDefaultReviewFilter);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: DEFAULT_PAGE_SIZE
  });

  const setFilter = (next: ReviewFilter) => {
    // Đổi mức đánh giá thì quay về trang 1
    if (next.rating !== filter.rating) setPagination((prev) => ({ ...prev, pageIndex: 0 }));
    setFilterState(next);
  };

  return { filter, pagination, setFilter, setPagination };
}
