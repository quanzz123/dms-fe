import {
  DetailInfoLayout,
  DetailInfoList,
  DetailInfoRow,
  DetailPanel,
  DetailPanelBody,
  DetailSection,
  DetailTabs
} from '@/components/detail/detail-panel';
import { formatDateTime } from '@/shared/utils';
import type { Account } from '../api/types';

// Chi tiết tài khoản CMS, mở ngay dưới dòng khi bấm vào dòng của bảng.
// Tên, email, nhãn tài khoản chính, đăng nhập gần nhất và trạng thái đã có trên dòng nên không lặp lại.
export function AccountDetailPanel({ account }: { account: Account }) {
  return (
    <DetailPanel>
      <DetailPanelBody>
        <DetailTabs
          aria-label='Chi tiết tài khoản'
          tabs={[
            {
              value: 'info',
              label: 'Thông tin',
              content: (
                <DetailInfoLayout>
                  <DetailSection title='Thông tin'>
                    <DetailInfoList>
                      <DetailInfoRow label='Số điện thoại'>{account.phoneNumber}</DetailInfoRow>
                      <DetailInfoRow label='Ngày tạo'>
                        {formatDateTime(account.createdAt)}
                      </DetailInfoRow>
                      <DetailInfoRow label='Cập nhật cuối'>
                        {formatDateTime(account.updatedAt)}
                      </DetailInfoRow>
                    </DetailInfoList>
                  </DetailSection>
                </DetailInfoLayout>
              )
            }
          ]}
        />
      </DetailPanelBody>
    </DetailPanel>
  );
}
