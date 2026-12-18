import type { ReactNode } from 'react';

interface OverviewTableSectionProps {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}

export function OverviewTableSection({ title, action, children }: OverviewTableSectionProps) {
  return (
    <section className='flex flex-col gap-3'>
      <div className='flex items-center justify-between gap-2'>
        <h4 className='text-sm font-semibold'>{title}</h4>
        {action}
      </div>
      {children}
    </section>
  );
}
