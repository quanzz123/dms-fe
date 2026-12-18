import type { QueryClient } from '@tanstack/react-query';
import { HeadContent, Outlet, Scripts, createRootRouteWithContext } from '@tanstack/react-router';

import { Toaster } from '@/components/ui/sonner';
import { ReactScan } from '@/components/react-scan';
import { ActiveThemeProvider } from '@/components/themes/active-theme';
import ThemeProvider from '@/components/themes/theme-provider';
import { DEFAULT_THEME } from '@/components/themes/theme.config';

import appIcon from '@/assets/logo/SaleOne_icon_app.png?url';
import appCss from '@/styles/globals.css?url';

export const Route = createRootRouteWithContext<{
  queryClient: QueryClient;
}>()({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'Nhựt Tùng DMS' },
      {
        name: 'description',
        content: 'Hệ thống quản trị Nhựt Tùng DMS'
      }
    ],
    links: [
      { rel: 'stylesheet', href: appCss },
      { rel: 'icon', type: 'image/png', href: appIcon },
      { rel: 'apple-touch-icon', href: appIcon }
    ]
  }),
  component: RootDocument
});

function RootDocument() {
  return (
    <html lang='vi' suppressHydrationWarning data-theme={DEFAULT_THEME}>
      <head>
        <HeadContent />
      </head>
      <body className='bg-background overflow-x-hidden overscroll-none font-sans antialiased'>
        <ThemeProvider
          attribute='class'
          defaultTheme='light'
          forcedTheme='light'
          enableSystem={false}
          disableTransitionOnChange
          enableColorScheme
        >
          <ActiveThemeProvider initialTheme={DEFAULT_THEME}>
            <ReactScan />
            <Toaster />
            <Outlet />
          </ActiveThemeProvider>
        </ThemeProvider>
        <Scripts />
      </body>
    </html>
  );
}
