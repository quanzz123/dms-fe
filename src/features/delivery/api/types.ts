import type {
  DeliveryStatus,
  DiscountType,
  PosOrderStatus,
  ReturnKind,
  ReturnStatus
} from '@/constants';

// ===== API: GET /admin/deliveries =====

export interface DeliveryPerson {
  id: number;
  fullName: string | null;
}

export interface DeliveryFailureReason {
  code: string;
  name: string;
  note: string | null;
}

export interface DeliveryPhoto {
  mediaId: number;
  url: string;
}

// Thông tin tóm tắt đơn hàng, dùng chung cho danh sách giao hàng và `attempts[].order` ở chi tiết
export interface DeliveryOrderSummary {
  posInvoiceId: number;
  code: string; // Mã hóa đơn POS
  customerName: string | null;
  deliveryAddress: string | null;
  itemCount: number;
  total: number;
  isRedelivery: boolean;
  attemptCount: number;
  lastFailureReason: DeliveryFailureReason | null;
}

export interface DeliveryItem extends DeliveryOrderSummary {
  id: number;
  status: DeliveryStatus;
  orderStatus?: PosOrderStatus | null; // trạng thái đơn hàng bên POS (có thể thiếu ở danh sách)
  holder: DeliveryPerson | null; // null khi admin xác nhận giao
  driver: DeliveryPerson;
  drivers?: DeliveryPerson[]; // mọi nhân viên từng giao đơn này
  deliveryNote: string | null;
  photos: DeliveryPhoto[];
  deliveredAt: string | null;
  deliveredByAdmin: boolean;
  deliveredByAdminUser?: DeliveryPerson | null; // admin xác nhận đã giao, có khi deliveredByAdmin = true
  statusUpdatedAt: string;
  updatedAt: string;
}

export interface DeliveryListFilters {
  limit?: number;
  offset?: number;
  search?: string;
  driverUserId?: string; // một hoặc nhiều id tài xế, cách nhau dấu phẩy, tối đa 50
  status?: string; // một hoặc nhiều DeliveryStatus, cách nhau dấu phẩy
  orderStatus?: string; // một hoặc nhiều PosOrderStatus, cách nhau dấu phẩy
  from?: string; // YYYY-MM-DD
  to?: string; // YYYY-MM-DD
  area?: string[]; // nhiều khu vực "Quận / huyện - Tỉnh / thành", gửi lặp param area, tối đa 20
}

export interface DeliveryListResponse {
  items: DeliveryItem[];
  meta: {
    total: number;
    limit: number;
    offset: number;
    totalAmount: number;
  };
}

// ===== Chi tiết một đơn giao hàng =====

export interface DeliveryCustomer {
  posCustomerId: number | null;
  code: string | null;
  name: string | null;
  phone: string | null;
}

export interface DeliveryLocation {
  latitude: number;
  longitude: number;
  accuracyM: number | null;
  isMock: boolean;
}

export interface DeliveryOrderItem {
  productName: string | null;
  variantName: string | null;
  // POS có thể không gửi đơn vị
  unit: string | null;
  quantity: number;
  price: number;
  lineTotal: number;
  isPromotion: boolean;
}

// Yêu cầu trả hàng dạng rút gọn, nằm trong `order.returnRequests` và `order.delivery.attempts[].returnRequests`
export interface DeliveryReturnRequestSummary {
  id: number;
  code: string;
  type: ReturnKind;
  createdAt: string;
  content: string;
  status: ReturnStatus;
}

export interface DeliveryOrderAttempt {
  id: number;
  attemptNo: number;
  driverName: string | null;
  result: string;
  reason: DeliveryFailureReason | null;
  doneAt: string;
  photos: DeliveryPhoto[];
  returnRequests?: DeliveryReturnRequestSummary[];
}

export interface DeliveryOrderDelivery {
  status: DeliveryStatus;
  attemptCount: number;
  isRedelivery: boolean;
  lastFailureReason: DeliveryFailureReason | null;
  attempts: DeliveryOrderAttempt[];
}

export interface DeliveryOrder {
  posInvoiceId: number;
  code: string;
  createdBy: string | null;
  createdAt: string | null;
  customer: DeliveryCustomer;
  deliveryAddress: string | null;
  total: number;
  note: string | null;
  items: DeliveryOrderItem[];
  discountType: DiscountType | null; // fixed (số tiền) hoặc percent (phần trăm); null khi không có chiết khấu cả đơn
  discountValue: number;
  discountAmount: number;
  delivery: DeliveryOrderDelivery;
  returnRequests?: DeliveryReturnRequestSummary[];
}

export interface DeliveryAttempt {
  id: number;
  attemptNo: number;
  result: string;
  reason: DeliveryFailureReason | null;
  note: string | null;
  doneAt: string;
  photos: DeliveryPhoto[];
  location: DeliveryLocation;
  distanceM: number | null;
  order: DeliveryOrderSummary;
  orderCancelled: string | null;
  driver: DeliveryPerson;
  isFar: boolean;
  mapUrl: string | null;
  returnRequests?: DeliveryReturnRequest[];
}

export interface DeliveryReturnRequest {
  id: number;
  code: string;
  type: ReturnKind;
  status: ReturnStatus;
  customer: DeliveryCustomer;
  sender: DeliveryPerson & { role: string };
  order?: { posInvoiceId: number; code: string } | null;
  deliveryAttempt?: {
    id: number;
    attemptNo: number;
    result: string;
    doneAt: string;
    deliveryId: number;
  } | null;
  photos: DeliveryPhoto[];
  createdAt: string;
  content: string;
  source: string;
  visitId: number | null;
  rejectReason: string | null;
  returnCode: string | null;
  handleNote: string | null;
  handledBy: DeliveryPerson | null;
  handledAt: string | null;
}

// Gồm mọi trường của DeliveryItem, thêm thông tin khách, lịch sử lần giao, đơn hàng và yêu cầu trả hàng
export interface DeliveryDetail extends DeliveryItem {
  customer?: DeliveryCustomer | null; // thiếu khi POS không trả đơn
  orderStatus: PosOrderStatus | null; // null khi POS không trả lời hoặc không có đơn
  redeliveryNo: number | null;
  attempts?: DeliveryAttempt[];
  order: DeliveryOrder | null; // null khi POS không trả về đơn
  returnRequests?: DeliveryReturnRequest[];
}
