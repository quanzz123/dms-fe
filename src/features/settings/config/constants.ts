import type { OperationConfigFormValues } from './schemas/operation-config';

interface OperationConfigField {
  key: keyof OperationConfigFormValues;
  /** Tiêu đề hiển thị của cấu hình */
  title: string;
  type: 'number' | 'time';
  /** Đơn vị hiển thị ở cuối ô nhập */
  unit?: string;
  /** Mô tả ngắn dưới tiêu đề */
  description: string;
}

interface OperationConfigGroup {
  /** Nhãn của nhóm (mỗi nhóm 2 cấu hình) */
  label: string;
  fields: OperationConfigField[];
}

// Thứ tự hiển thị các nhóm cấu hình trong card "Cấu hình vận hành"
export const OPERATION_CONFIG_GROUPS: OperationConfigGroup[] = [
  {
    label: 'Check-in',
    fields: [
      {
        key: 'radiusM',
        title: 'Bán kính check-in hợp lệ',
        type: 'number',
        unit: 'm',
        description:
          'Sale check-in trong bán kính này tính Đúng vị trí; ngoài bán kính phải chọn lý do Ngoại lệ GPS.'
      },
      {
        key: 'maxAccuracyM',
        title: 'Sai số GPS tối đa để lưu toạ độ lần đầu',
        type: 'number',
        unit: 'm',
        description:
          'Khách chưa có toạ độ: chỉ lưu vị trí check-in làm toạ độ khi sai số GPS của điện thoại không vượt mức này'
      }
    ]
  },
  {
    label: 'Tuyến và lượt ghé',
    fields: [
      {
        key: 'routeDayCloseTime',
        title: 'Mốc tự kết thúc tuyến',
        type: 'time',
        description:
          'Đến giờ này, tuyến chưa kết thúc sẽ tự đóng; điểm chưa ghé chuyển Không ghé, Sale bổ sung lý do sau.'
      },
      {
        key: 'autoCheckoutMinutes',
        title: 'Tự checkout sau',
        type: 'number',
        unit: 'phút',
        description:
          'Lượt ghé chưa check-out sau thời gian này sẽ tự check-out, kết quả “Tự check-out”.'
      }
    ]
  }
];
