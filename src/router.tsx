import {
  createRouter as createTanStackRouter,
  Link,
  useRouter,
  type ErrorComponentProps
} from '@tanstack/react-router';
import { isAxiosError } from 'axios';
import { PageLoadingBar } from '@/components/layout/app-loading-screen';
import { Icons } from '@/components/icons';
import { ErrorIllustration, NotFoundIllustration, PageState } from '@/components/layout/page-state';
import { Button } from '@/components/ui/button';
import { getApiErrorMessage } from '@/lib/api-error';
import { setupRouterSsrQueryIntegration } from '@tanstack/react-router-ssr-query';
import { getQueryClient } from '@/lib/query-client';
import { routeTree } from './routeTree.gen';

export const getRouter = createRouter;

// Màn lỗi khi một trang không hiển thị được. Lỗi API có câu tiếng Việt thì hiện câu đó;
// lỗi khác (render, tham số URL sai...) chỉ hiện câu chung, chi tiết ghi ra console
function RouteError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  const detail = isAxiosError(error) ? getApiErrorMessage(error) : null;

  return (
    <PageState
      illustration={<ErrorIllustration />}
      title='Không hiển thị được trang này'
      description={
        detail ??
        'Có lỗi khi tải hoặc hiển thị dữ liệu. Bạn thử tải lại trang, nếu vẫn lỗi thì quay về trang Tổng quan.'
      }
      actions={
        <>
          <Button variant='outline' asChild>
            <Link to='/'>Về Tổng quan</Link>
          </Button>
          <Button
            onClick={() => {
              reset();
              void router.invalidate();
            }}
          >
            <Icons.refresh aria-hidden='true' />
            Tải lại
          </Button>
        </>
      }
    />
  );
}

function RouteNotFound() {
  return (
    <PageState
      illustration={<NotFoundIllustration />}
      title='Không tìm thấy trang'
      description='Trang bạn đang tìm không tồn tại hoặc đã được chuyển sang địa chỉ khác.'
      actions={
        <Button asChild>
          <Link to='/'>Về Tổng quan</Link>
        </Button>
      }
    />
  );
}

export function createRouter() {
  const queryClient = getQueryClient();

  const router = createTanStackRouter({
    routeTree,
    scrollRestoration: true,
    defaultPreloadStaleTime: 0,
    context: { queryClient },
    // Trang con của dashboard đang tải: thanh tiến trình mảnh (sidebar thật vẫn hiện bên ngoài)
    defaultPendingComponent: PageLoadingBar,
    defaultErrorComponent: RouteError,
    defaultNotFoundComponent: RouteNotFound
  });

  setupRouterSsrQueryIntegration({ router, queryClient });

  return router;
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
