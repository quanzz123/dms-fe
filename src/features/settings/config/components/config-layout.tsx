interface ConfigLayoutProps {
  main: React.ReactNode;
  aside: React.ReactNode;
}

// Khung tab "Cấu hình": cột chính chiếm 2/3, cột phụ (xếp dọc các card) chiếm 1/3.
// Màn hình nhỏ thì xếp chồng một cột.
export function ConfigLayout({ main, aside }: ConfigLayoutProps) {
  return (
    <div className='grid min-h-0 flex-1 grid-cols-1 gap-4 overflow-y-auto lg:grid-cols-3'>
      <div className='flex flex-col gap-4 lg:col-span-2'>{main}</div>
      <div className='flex flex-col gap-4'>{aside}</div>
    </div>
  );
}
