export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: UserProfile;
}

export interface RegisterRequest {
  email: string;
  password: string;
  confirmPassword: string;
  firstName: string;
  lastName: string;
  pinCode: string;
}

export interface RegisterResponse {
  accessToken: string;
  refreshToken: string;
  user: UserProfile;
}

export interface ChangePasswordRequest {
  oldPassword: string;
  newPassword: string;
}

export interface ResetPasswordResponse {
  message: string;
  success: boolean;
  accessToken?: string;
}

export interface UserProfile {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: "PARENT" | "ADMIN";
  subscription: {
    plan: string;
    status: string;
    expiresAt?: string;
  } | null;
  settings: {
    soundEnabled: boolean;
    musicEnabled: boolean;
    notificationsEnabled: boolean;
  } | null;
  hasPinCode: boolean;
  createdAt: string;
  updatedAt: string;
  _count: {
    students: number;
    createdSets: number;
  };
}

export interface ExtendedRequestInit extends RequestInit {
  silentErrors?: boolean;
}

export interface VerifyPinResponse {
  valid?: boolean;
  isLocked?: boolean;
  remainingAttempts?: number;
  lockDuration?: number;
  message?: string;
  status?: number;
}

export interface VerifyPinResult {
  success: boolean;
  message: string;
  isLocked?: boolean;
  remainingAttempts?: number;
  lockDuration?: number;
  lockUntil?: Date;
}
