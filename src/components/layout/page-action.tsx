import { createContext, useContext, type ReactNode } from 'react';

// Nút hành động của trang (Tạo…, Xuất…, Lấy từ POS): PageContainer nhận qua `pageAction` và đưa xuống đây,
// thanh lọc của trang (FilterBar) vẽ nó ở cuối hàng bộ lọc, sát phải; không đặt ở hàng tiêu đề
const PageActionContext = createContext<ReactNode>(null);

export const PageActionProvider = PageActionContext.Provider;

export function usePageAction() {
  return useContext(PageActionContext);
}
