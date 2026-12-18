import React from 'react';
import { Heading } from '../ui/heading';
import type { InfobarContent } from '@/components/ui/infobar';
import { PageActionProvider } from './page-action';

export default function PageContainer({
  children,
  access = true,
  accessFallback,
  pageTitle,
  pageDescription,
  infoContent,
  pageAction
}: {
  children: React.ReactNode;
  access?: boolean;
  accessFallback?: React.ReactNode;
  pageTitle?: string;
  pageDescription?: string;
  infoContent?: InfobarContent;
  // Nút hành động của trang: hiện ở cuối hàng bộ lọc (FilterBar), không ở hàng tiêu đề
  pageAction?: React.ReactNode;
}) {
  if (!access) {
    return (
      <div className='flex flex-1 items-center justify-center p-4 md:px-6'>
        {accessFallback ?? (
          <div className='text-muted-foreground text-center text-lg'>
            You do not have access to this page.
          </div>
        )}
      </div>
    );
  }

  return (
    <div className='flex min-w-0 flex-1 flex-col p-4 md:px-6'>
      {pageTitle && (
        <div className='mb-4'>
          <Heading
            title={pageTitle}
            description={pageDescription ?? ''}
            infoContent={infoContent}
          />
        </div>
      )}
      <PageActionProvider value={pageAction ?? null}>{children}</PageActionProvider>
    </div>
  );
}
