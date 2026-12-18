import type { InfobarContent } from '@/components/ui/infobar';

export const productInfoContent: InfobarContent = {
  title: 'Quản lý sản phẩm',
  sections: [
    {
      title: 'Tổng quan',
      description:
        'Trang Sản phẩm cho phép bạn quản lý danh mục sản phẩm. Bạn có thể xem danh sách dưới dạng bảng với sắp xếp, lọc, phân trang và tìm kiếm. Dùng nút "Thêm mới" để tạo sản phẩm.',
      links: [
        {
          title: 'Hướng dẫn quản lý sản phẩm',
          url: '#'
        }
      ]
    },
    {
      title: 'Thêm sản phẩm',
      description:
        'Để thêm sản phẩm mới, nhấn nút "Thêm mới" trên đầu trang. Biểu mẫu cho phép nhập tên, mô tả, giá, danh mục và tải ảnh sản phẩm.',
      links: [
        {
          title: 'Tài liệu thêm sản phẩm',
          url: '#'
        }
      ]
    },
    {
      title: 'Chỉnh sửa sản phẩm',
      description:
        'Bạn có thể chỉnh sửa sản phẩm hiện có từ menu thao tác trong bảng. Thay đổi sẽ được lưu khi gửi biểu mẫu.',
      links: [
        {
          title: 'Hướng dẫn chỉnh sửa sản phẩm',
          url: '#'
        }
      ]
    },
    {
      title: 'Xoá sản phẩm',
      description:
        'Sản phẩm có thể được xoá từ bảng danh sách. Bạn sẽ được yêu cầu xác nhận trước khi sản phẩm bị xoá khỏi danh mục.',
      links: [
        {
          title: 'Chính sách xoá sản phẩm',
          url: '#'
        }
      ]
    },
    {
      title: 'Tính năng bảng',
      description:
        'Bảng sản phẩm hỗ trợ sắp xếp, lọc, phân trang và tìm kiếm để quản lý danh mục lớn hiệu quả.',
      links: [
        {
          title: 'Tài liệu tính năng bảng',
          url: '#'
        },
        {
          title: 'Hướng dẫn sắp xếp và lọc',
          url: '#'
        }
      ]
    },
    {
      title: 'Trường dữ liệu sản phẩm',
      description:
        'Mỗi sản phẩm gồm tên, mô tả, giá, danh mục và ảnh. Các trường có thể được chỉnh sửa khi tạo hoặc cập nhật sản phẩm.',
      links: [
        {
          title: 'Đặc tả trường sản phẩm',
          url: '#'
        }
      ]
    }
  ]
};
