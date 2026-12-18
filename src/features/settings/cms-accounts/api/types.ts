export type AccountStatus = 'active' | 'inactive';

export interface Account {
  id: number;
  fullName: string;
  phoneNumber: string | null;
  email: string;
  status: AccountStatus;
  isPrimary: boolean;
  lastLoginAt: string | null; // ISO 8601
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
}

export interface AccountFilters {
  limit?: number;
  offset?: number;
  searchString?: string; // Tìm theo tên / email
  status?: AccountStatus; // undefined = tất cả
}

export interface AccountsResponse {
  items: Account[];
  meta: {
    total: number;
    offset: number;
    limit: number;
  };
}

export interface CreateAccountPayload {
  fullName: string;
  email: string;
  phoneNumber?: string;
  password: string;
}

export interface UpdateAccountPayload {
  fullName: string;
  email: string;
  phoneNumber?: string;
}

export interface ChangeAccountPasswordPayload {
  currentPassword?: string; // Chỉ cần khi tự đổi mật khẩu của chính mình
  password: string;
}

export interface ChangeMyPasswordPayload {
  currentPassword: string;
  newPassword: string;
}

// Backend cấp token mới sau khi đổi mật khẩu để phiên hiện tại không bị đăng xuất
export interface ChangeMyPasswordResponse {
  accessToken: string;
}
