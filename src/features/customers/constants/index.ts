// Nơi duy nhất khai báo các giá trị enum BE trả về (+ nhãn, màu hiển thị).
// BE đổi giá trị thì chỉ sửa ở đây; nơi khác dùng CUSTOMER_STATUS.ACTIVE, ...

export const CUSTOMER_STATUS = {
  INACTIVE: 'inactive',
  ACTIVE: 'active'
} as const;
export type CustomerStatus = (typeof CUSTOMER_STATUS)[keyof typeof CUSTOMER_STATUS];

// Việc đã làm với toạ độ khách hàng
export const CUSTOMER_LOCATION_ACTION = {
  SET_FIRST_CHECK_IN: 'set_first_check_in',
  SET_FROM_VISIT: 'set_from_visit',
  SET_BY_ADMIN: 'set_by_admin'
} as const;
export type CustomerLocationAction =
  (typeof CUSTOMER_LOCATION_ACTION)[keyof typeof CUSTOMER_LOCATION_ACTION];

// Nguồn của toạ độ
export const CUSTOMER_LOCATION_SOURCE = {
  FIRST_CHECK_IN: 'first_check_in',
  ADMIN: 'admin',
  ADMIN_VISIT: 'admin_visit'
} as const;
export type CustomerLocationSource =
  (typeof CUSTOMER_LOCATION_SOURCE)[keyof typeof CUSTOMER_LOCATION_SOURCE];

export const CUSTOMER_LOCATION_SOURCE_LABEL: Record<CustomerLocationSource, string> = {
  [CUSTOMER_LOCATION_SOURCE.FIRST_CHECK_IN]: 'Lượt ghé đầu của Sale',
  [CUSTOMER_LOCATION_SOURCE.ADMIN]: 'Quản trị viên nhập',
  [CUSTOMER_LOCATION_SOURCE.ADMIN_VISIT]: 'Quản trị viên lấy từ lượt ghé'
};

export const CUSTOMER_LOCATION_ACTION_LABEL: Record<CustomerLocationAction, string> = {
  [CUSTOMER_LOCATION_ACTION.SET_FIRST_CHECK_IN]: 'Lưu lần đầu khi checkin',
  [CUSTOMER_LOCATION_ACTION.SET_FROM_VISIT]: 'Cập nhật từ lượt ghé',
  [CUSTOMER_LOCATION_ACTION.SET_BY_ADMIN]: 'Quản trị viên nhập toạ độ'
};

export const CUSTOMER_STATUS_LABEL: Record<CustomerStatus, string> = {
  [CUSTOMER_STATUS.ACTIVE]: 'Đang hoạt động',
  [CUSTOMER_STATUS.INACTIVE]: 'Ngừng hoạt động'
};

// API chỉ nhận tối đa 20 nhóm cam kết trong một lần lọc
export const MAX_COMMITTED_GROUP_FILTER = 20;

// Cột sắp xếp được: id cột trên bảng -> tên trường gửi lên API (orderBy dạng `<trường>.asc|desc`, gửi lặp param)
export const CUSTOMER_SORT_FIELD = {
  name: 'fullName',
  ward: 'area',
  saleName: 'responsibleSale',
  debtLimit: 'debtLimit',
  debt: 'debt'
} as const;
