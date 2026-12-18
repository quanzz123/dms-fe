import { useCallback, useState } from 'react';

// Dòng đang mở chi tiết của một bảng (bấm dòng để mở, bấm lại để đóng).
// Chỉ coi là đang mở khi dòng đó còn trên trang hiện tại; `initialId` lấy từ URL (?expanded=) khi đi từ trang khác sang.
export function useExpandedRow<TId extends string | number>(ids: readonly TId[], initialId?: TId) {
  const [expandedId, setExpandedId] = useState<TId | null>(initialId ?? null);
  const activeId = expandedId !== null && ids.includes(expandedId) ? expandedId : null;
  const toggle = useCallback(
    (id: TId) => setExpandedId((current) => (current === id ? null : id)),
    []
  );
  return { expandedId: activeId, toggle };
}
