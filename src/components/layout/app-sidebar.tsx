import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '@/components/ui/alert-dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import appIcon from '@/assets/logo/SaleOne_icon_app.png?url';
import { navGroups } from '@/config/nav-config';
import { logoutMutation } from '@/features/auth/api/mutations';
import { useMediaQuery } from '@/hooks/use-media-query';
import { useFilteredNavGroups } from '@/hooks/use-nav';
import { getApiErrorMessage } from '@/lib/api-error';
import { getQueryClient } from '@/lib/query-client';
import { currentUserQueryOptions, userKeys } from '@/features/users/api/queries';
import { pendingReturnCountQueryOptions } from '@/features/return-warranty/api/queries';
import { UserAvatar } from '@/features/users/components/user-avatar';
import { getUserName } from '@/features/users/utils';
import type { NavItem } from '@/types';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Link, useLocation, useRouter } from '@tanstack/react-router';
import * as React from 'react';
import { toast } from 'sonner';
import { Icons } from '../icons';
import { renderNavIcon } from './nav-icon';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
  useSidebar
} from '@/components/ui/sidebar';

const MAX_BADGE_COUNT = 99;

export default function AppSidebar() {
  const { pathname } = useLocation();
  const router = useRouter();
  const { isOpen } = useMediaQuery();
  const [confirmLogoutOpen, setConfirmLogoutOpen] = React.useState(false);
  const filteredGroups = useFilteredNavGroups(navGroups);
  const currentUserQuery = useQuery(currentUserQueryOptions());
  const currentUser = currentUserQuery.data;
  const pendingReturnCountQuery = useQuery(pendingReturnCountQueryOptions());
  const badgeCounts: Record<NonNullable<NavItem['badgeKey']>, number | undefined> = {
    returnPending: pendingReturnCountQuery.data
  };
  const logout = useMutation({
    ...logoutMutation,
    onSuccess: () => {
      toast.success('Đăng xuất thành công');
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Không thể đăng xuất khỏi máy chủ'));
    },
    onSettled: () => {
      getQueryClient().removeQueries({ queryKey: userKeys.current() });
      router.navigate({ to: '/auth/sign-in' });
    }
  });

  React.useEffect(() => {
    // Side effects based on sidebar state changes
  }, [isOpen]);

  return (
    <Sidebar variant='sidebar' collapsible='icon'>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size='lg' asChild>
              <Link to='/overview'>
                <img src={appIcon} alt='' className='aspect-square size-8 shrink-0 rounded-sm' />
                <div className='grid flex-1 text-left leading-tight'>
                  <span className='truncate text-base font-semibold'>Nhựt Tùng DMS</span>
                  <span className='text-muted-foreground truncate text-[13px]'>
                    Quản lý tuyến bán hàng
                  </span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent className='overflow-x-hidden'>
        {filteredGroups.map((group) => (
          <SidebarGroup key={group.label || 'ungrouped'} className='py-0'>
            {group.label && (
              <SidebarGroupLabel className='text-[15px]'>{group.label}</SidebarGroupLabel>
            )}
            <SidebarMenu>
              {group.items.map((item) => {
                const hasActiveChild = item.items?.some((subItem) => pathname === subItem.url);

                return item?.items && item?.items?.length > 0 ? (
                  <NavParentItem
                    key={`${item.title}-${hasActiveChild ? 'active' : 'inactive'}`}
                    item={item}
                    pathname={pathname}
                    hasActiveChild={!!hasActiveChild}
                  />
                ) : (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      tooltip={item.title}
                      isActive={pathname === item.url}
                      className='h-10 text-base [&>svg]:size-5 [&>img]:size-5'
                      onClick={(event) => {
                        if (pathname === item.url) event.preventDefault();
                      }}
                    >
                      <Link to={item.url}>
                        {renderNavIcon(item.icon)}
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                    {item.badgeKey && badgeCounts[item.badgeKey] ? (
                      <SidebarMenuBadge className='top-2.5! rounded-full bg-red-100 px-1.5 text-red-700! dark:bg-red-950 dark:text-red-300!'>
                        {badgeCounts[item.badgeKey]! > MAX_BADGE_COUNT
                          ? `${MAX_BADGE_COUNT}+`
                          : badgeCounts[item.badgeKey]}
                      </SidebarMenuBadge>
                    ) : null}
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton
                  size='lg'
                  className='data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground'
                >
                  {currentUser ? (
                    <UserAvatar
                      user={currentUser}
                      className='size-8 rounded-full'
                      imageClassName='rounded-full object-cover p-0'
                    />
                  ) : (
                    <div className='bg-muted flex aspect-square size-8 shrink-0 items-center justify-center rounded-full'>
                      <Icons.account className='size-4' />
                    </div>
                  )}
                  <div className='grid flex-1 text-left leading-tight'>
                    <span
                      className='truncate text-base font-medium'
                      title={currentUser ? getUserName(currentUser) : undefined}
                    >
                      {currentUser
                        ? getUserName(currentUser)
                        : currentUserQuery.isError
                          ? 'Không thể tải tài khoản'
                          : 'Đang tải...'}
                    </span>
                    <span
                      className='text-muted-foreground truncate text-[13px]'
                      title={currentUser?.email ?? undefined}
                    >
                      {currentUser?.email ?? '—'}
                    </span>
                  </div>
                  <Icons.chevronsDown className='ml-auto size-4' />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                className='w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg'
                side='bottom'
                align='end'
                sideOffset={4}
              >
                <DropdownMenuItem
                  disabled={logout.isPending}
                  // Hỏi xác nhận trước khi đăng xuất
                  onSelect={() => setConfirmLogoutOpen(true)}
                >
                  <Icons.logout className='mr-2 h-4 w-4' />
                  {logout.isPending ? 'Đang đăng xuất...' : 'Đăng xuất'}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <AlertDialog open={confirmLogoutOpen} onOpenChange={setConfirmLogoutOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Đăng xuất khỏi hệ thống?</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn sẽ cần đăng nhập lại để tiếp tục sử dụng.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Huỷ</AlertDialogCancel>
            <AlertDialogAction onClick={() => logout.mutate()}>Đăng xuất</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <SidebarEdgeToggle />
      <SidebarRail className='outline-none focus-visible:outline-none' />
    </Sidebar>
  );
}

// Mục có menu con. Sidebar mở rộng: xổ xuống tại chỗ (Collapsible). Sidebar thu gọn: phần xổ
// bị ẩn nên hiện menu con dạng popup bên phải icon.
function NavParentItem({
  item,
  pathname,
  hasActiveChild
}: {
  item: NavItem;
  pathname: string;
  hasActiveChild: boolean;
}) {
  const { state, isMobile } = useSidebar();
  const collapsed = state === 'collapsed' && !isMobile;
  const subItems = item.items ?? [];
  const [menuOpen, setMenuOpen] = React.useState(false);

  if (collapsed) {
    return (
      <SidebarMenuItem>
        <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              tooltip={{ children: item.title, hidden: menuOpen }}
              isActive={pathname === item.url || hasActiveChild}
              className='h-10 text-base [&>svg]:size-5 [&>img]:size-5'
            >
              {renderNavIcon(item.icon)}
              <span>{item.title}</span>
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent side='right' align='start' sideOffset={8} className='min-w-48'>
            <DropdownMenuLabel className='text-base'>{item.title}</DropdownMenuLabel>
            {subItems.map((subItem) => (
              <DropdownMenuItem
                key={subItem.title}
                asChild
                className={cn('text-base', pathname === subItem.url && 'bg-accent font-medium')}
              >
                <Link to={subItem.url}>{subItem.title}</Link>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    );
  }

  return (
    <Collapsible
      asChild
      defaultOpen={item.isActive || hasActiveChild}
      className='group/collapsible'
    >
      <SidebarMenuItem>
        <CollapsibleTrigger asChild>
          <SidebarMenuButton
            tooltip={item.title}
            isActive={pathname === item.url && !hasActiveChild}
            className='h-10 text-base [&>svg]:size-5 [&>img]:size-5'
          >
            {renderNavIcon(item.icon)}
            <span>{item.title}</span>
            <Icons.chevronRight className='ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90' />
          </SidebarMenuButton>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <SidebarMenuSub>
            {subItems.map((subItem) => (
              <SidebarMenuSubItem key={subItem.title}>
                <SidebarMenuSubButton
                  asChild
                  isActive={pathname === subItem.url}
                  className='h-9 text-base'
                >
                  <Link to={subItem.url}>
                    <span>{subItem.title}</span>
                  </Link>
                </SidebarMenuSubButton>
              </SidebarMenuSubItem>
            ))}
          </SidebarMenuSub>
        </CollapsibleContent>
      </SidebarMenuItem>
    </Collapsible>
  );
}

// Nút tròn nằm trên mép phải sidebar, ngang hàng logo: mũi tên chỉ hướng sidebar sẽ đi
// (← thu gọn, → mở rộng). Luôn ở cùng một chỗ dù sidebar đang mở hay thu gọn. Phím tắt Ctrl/⌘ + B.
function SidebarEdgeToggle() {
  const { state, toggleSidebar } = useSidebar();
  const collapsed = state === 'collapsed';
  const label = collapsed ? 'Mở rộng thanh bên (Ctrl/⌘ + B)' : 'Thu gọn thanh bên (Ctrl/⌘ + B)';
  const Icon = collapsed ? Icons.chevronRight : Icons.chevronLeft;

  return (
    <button
      type='button'
      onClick={toggleSidebar}
      aria-label={label}
      title={label}
      className='bg-card text-muted-foreground hover:text-foreground hover:bg-muted focus-visible:ring-ring absolute top-5 -right-3 z-30 hidden size-6 items-center justify-center rounded-full border shadow-sm transition-colors focus-visible:ring-2 focus-visible:outline-none md:flex'
    >
      <Icon className='size-3.5' />
    </button>
  );
}
