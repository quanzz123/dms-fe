import { TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';

interface TabsBarItem {
  value: string;
  label: React.ReactNode;
}

interface TabsBarProps {
  tabs: readonly TabsBarItem[];
  'aria-label'?: string;
  className?: string;
  // Nội dung nằm cùng hàng, sát phải thanh tab (nút thao tác, badge)
  trailing?: React.ReactNode;
}

// Thanh tab kiểu gạch chân, làm đậm để không chìm vào nền xám của trang:
// - đường kẻ dưới cả thanh đậm hơn border thường
// - tab khác: chữ màu chữ chính (70%), không dùng xám nhạt
// - tab đang chọn: chữ primary đậm + gạch dưới 3px
export const TABS_BAR_LIST_CLASS =
  'h-auto w-full justify-start gap-8 overflow-x-auto overflow-y-hidden rounded-none border-b border-muted-foreground/25 bg-transparent p-0';

export const TABS_BAR_TRIGGER_CLASS =
  'text-foreground/70 hover:text-foreground data-[state=active]:text-primary data-[state=active]:border-primary -mb-px h-11 flex-none rounded-none border-0 border-b-[3px] border-transparent bg-transparent px-1 text-base font-medium shadow-none data-[state=active]:bg-transparent data-[state=active]:font-semibold data-[state=active]:shadow-none dark:data-[state=active]:border-primary dark:data-[state=active]:bg-transparent';

// Phải đặt bên trong <Tabs> để TabsTrigger lấy được value đang chọn
export function TabsBar({ tabs, 'aria-label': ariaLabel, className, trailing }: TabsBarProps) {
  const list = (
    <TabsList
      aria-label={ariaLabel}
      className={cn(TABS_BAR_LIST_CLASS, trailing && 'w-auto min-w-0 border-b-0', className)}
    >
      {tabs.map((tab) => (
        <TabsTrigger key={tab.value} value={tab.value} className={TABS_BAR_TRIGGER_CLASS}>
          {tab.label}
        </TabsTrigger>
      ))}
    </TabsList>
  );
  if (!trailing) return list;
  // Đường kẻ dưới chuyển ra hàng bao ngoài để chạy suốt cả phần tab lẫn phần bên phải
  return (
    <div className='border-muted-foreground/25 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b'>
      {list}
      <div className='flex flex-wrap items-center gap-2 pb-1'>{trailing}</div>
    </div>
  );
}
