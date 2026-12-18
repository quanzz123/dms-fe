import type { ReactNode } from 'react';

// Khối thông tin gồm nhãn (trên) và nội dung (dưới)
export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className='flex min-w-0 flex-col gap-1.5'>
      <span className='text-muted-foreground text-sm'>{label}</span>
      {children}
    </div>
  );
}
