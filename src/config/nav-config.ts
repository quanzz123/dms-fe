import { NavGroup } from '@/types';

/**
 * Navigation configuration
 *
 * This configuration is used for both the sidebar navigation and Cmd+K bar.
 * Items are organized into groups, each rendered with a SidebarGroupLabel.
 * Groups with an empty label are rendered without a label.
 * Trang có nhiều danh sách thì mỗi danh sách là một mục con (`items`), một trang riêng:
 * bấm mục cha để mở/đóng, không dùng tab trong trang.
 */
export const navGroups: NavGroup[] = [
  {
    label: '',
    items: [
      {
        title: 'Tổng quan',
        url: '/overview',
        icon: 'overview',
        isActive: false,
        shortcut: ['d', 'd'],
        items: []
      }
    ]
  },
  {
    label: 'Vận hành',
    items: [
      {
        title: 'Tuyến đi',
        url: '/sale-routes',
        icon: 'routes',
        shortcut: ['t', 'd'],
        isActive: false,
        items: []
      },

      {
        title: 'Nhiệm vụ',
        url: '/mission',
        icon: 'checkBox',
        isActive: false,
        items: [
          { title: 'Từng việc', url: '/mission/by-person', shortcut: ['n', 'v'], items: [] },
          { title: 'Theo nhiệm vụ', url: '/mission/by-mission', shortcut: ['n', 'm'], items: [] }
        ]
      },
      {
        title: 'Thông báo',
        url: '/notifications',
        icon: 'notification',
        isActive: false,
        items: [
          {
            title: 'Thông báo nội bộ',
            url: '/notifications/announcements',
            shortcut: ['t', 'b'],
            items: []
          },
          {
            title: 'Nhật ký hệ thống',
            url: '/notifications/system',
            shortcut: ['n', 'k'],
            items: []
          }
        ]
      },
      {
        title: 'Trả hàng/BH',
        url: '/return',
        icon: 'arrowBack',
        shortcut: ['t', 'h'],
        badgeKey: 'returnPending',
        isActive: false,
        items: []
      },
      {
        title: 'Giao hàng',
        url: '/delivery',
        icon: 'truck',
        shortcut: ['n', 'h'],
        isActive: false,
        items: []
      }
    ]
  },
  {
    label: 'Dữ liệu',
    items: [
      {
        title: 'Khách hàng',
        url: '/customers',
        icon: 'customer',
        shortcut: ['k', 'h'],
        isActive: false,
        items: []
      },
      {
        title: 'Nhân viên',
        url: '/employees',
        icon: 'user',
        isActive: false,
        items: [
          { title: 'NV kinh doanh', url: '/employees/sales', shortcut: ['u', 'u'], items: [] },
          { title: 'NV giao hàng', url: '/employees/delivery', shortcut: ['u', 'g'], items: [] },
          { title: 'Giao thay', url: '/employees/substitute', shortcut: ['g', 't'], items: [] }
        ]
      }
    ]
  },
  {
    label: 'Hệ thống',
    items: [
      {
        title: 'Cài đặt',
        url: '/settings',
        icon: 'settings',
        isActive: false,
        items: [
          {
            title: 'Cấu hình',
            url: '/settings/config',
            shortcut: ['c', 'h'],
            items: []
          },
          {
            title: 'Tài khoản',
            url: '/settings/accounts',
            shortcut: ['t', 'k'],
            items: []
          }
        ]
      }
    ]
  }
];

/**
 * Cấu hình các mục ở chân trang Sidebar (Footer Navigation)
 * Thêm / bớt / sửa các mục footer tại đây.
 */
// export const footerNavItems: NavItem[] = [
//   {
//     title: 'Cài đặt hệ thống',
//     url: '/settings',
//     icon: 'settings',
//     items: []
//   },
//   {
//     title: 'Hỗ trợ kỹ thuật',
//     url: '/support',
//     icon: 'headset',
//     items: []
//   }
// ];
