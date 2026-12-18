export type User = {
  id: number;
  userName: string;
  mediaId: number | null;
  email: string;
  firstName: string;
  familyName: string;
  phoneNumber: string | null;
  status: UserStatus;
  description: string | null;
  metadata: unknown;
  secureUrl: string | null;
  createdAt: string;
  updatedAt: string;
  version: number;
};

// Response của GET /users/me: trả về họ tên đầy đủ thay vì firstName/familyName
export type CurrentUser = {
  id: number;
  posUserId: number | null;
  role: string;
  fullName: string;
  phoneNumber: string | null;
  email: string;
  status: UserStatus;
  lastLoginAt: string | null;
  metadata: unknown;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  version: number;
};

export const USER_STATUS = {
  INACTIVE: 'inactive',
  ACTIVE: 'active'
} as const;

export type UserStatus = (typeof USER_STATUS)[keyof typeof USER_STATUS];
