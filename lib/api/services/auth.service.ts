import { httpClient } from "../core/http";
import { storage } from "../core/storage";
import {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  ChangePasswordRequest,
  UserProfile,
  VerifyPinResponse,
  VerifyPinResult,
} from "../types";
import axios from "axios";

export const authService = {
  // 1. Đăng nhập & Lưu token tự động
  login: async (credentials: LoginRequest): Promise<LoginResponse> => {
    const response = await httpClient.post<LoginResponse>(
      "/auth/login",
      credentials
    );

    // Side-effect: Lưu session ngay sau khi login thành công
    if (response.accessToken) {
      storage.setToken(response.accessToken);
    }
    if (response.refreshToken) {
      storage.setRefreshToken(response.refreshToken);
    }
    if (response.user) {
      storage.setUserProfile(response.user);
    }

    return response;
  },

  // 2. Đăng ký
  register: async (data: RegisterRequest): Promise<RegisterResponse> => {
    const response = await httpClient.post<RegisterResponse>(
      "/auth/register",
      data
    );

    // Tương tự login, nếu BE trả token luôn thì lưu lại
    if (response.accessToken) {
      storage.setToken(response.accessToken);
    }
    if (response.user) {
      storage.setUserProfile(response.user);
    }

    return response;
  },

  // 3. Đăng xuất
  logout: async (): Promise<void> => {
    // Xóa sạch localStorage
    storage.clearAll();

    // Xử lý logic clear store của Zustand (giữ nguyên logic cũ của bạn)
    if (typeof window !== "undefined") {
      try {
        // Dynamic import để tránh lỗi SSR
        const { useStudentStore } = await import("@/lib/store/student-store");
        useStudentStore.getState().clearAll();
      } catch (error) {
        console.warn("Could not clear student store:", error);
      }
    }
  },

  // 4. Quản lý Profile
  getProfile: async (): Promise<UserProfile> => {
    return httpClient.get<UserProfile>("/users/me");
  },

  verifyPin: async (pinCode: string): Promise<VerifyPinResult> => {
    try {
      await httpClient.post<VerifyPinResponse>("/auth/verify-pin", { pinCode });

      // ✅ Case: Xác thực thành công
      return {
        success: true,
        message: "Xác thực thành công!",
      };
    } catch (error: any) {
      const errResponse = error as VerifyPinResponse;

      if (errResponse?.isLocked) {
        const lockDuration = errResponse.lockDuration ?? 300; // Mặc định 300s
        const lockUntil = new Date(Date.now() + lockDuration * 1000);

        return {
          success: false,
          isLocked: true,
          lockDuration,
          lockUntil,
          message:
            errResponse.message ||
            "Tài khoản tạm thời bị khóa do nhập sai nhiều lần.",
        };
      }

      if (typeof errResponse?.remainingAttempts === "number") {
        return {
          success: false,
          isLocked: false,
          remainingAttempts: errResponse.remainingAttempts,
          message:
            errResponse.message ||
            `Mã PIN không đúng. Bạn còn ${errResponse.remainingAttempts} lần thử.`,
        };
      }

      if (errResponse?.status === 401 && errResponse.status >= 500) {
        return {
          success: false,
          message: "Hệ thống đang bảo trì. Vui lòng thử lại sau.",
        };
      }

      return {
        success: false,
        message:
          errResponse?.message ||
          "Lỗi không xác định. Vui lòng kiểm tra kết nối mạng.",
      };
    }
  },

  updateProfile: async (data: Partial<UserProfile>): Promise<UserProfile> => {
    const response = await httpClient.put<UserProfile>("/users/me", data);

    // Cập nhật lại profile trong local storage để đồng bộ
    storage.setUserProfile(response);

    return response;
  },

  // 5. Quản lý Mật khẩu
  changePassword: async (
    data: ChangePasswordRequest
  ): Promise<{ message: string }> => {
    return httpClient.put<{ message: string }>("/auth/change-password", data);
  },

  forgotPassword: async (email: string): Promise<{ message: string }> => {
    return httpClient.post<{ message: string }>("/auth/forgot-password", {
      email,
    });
  },

  // Lưu ý: data gồm { email, otp, newPassword }
  resetPassword: async (data: {
    email: string;
    otp: string;
    newPassword: string;
  }): Promise<{ message: string }> => {
    return httpClient.post<{ message: string }>("/auth/reset-password", data);
  },

  // 6. Refresh Token
  refreshToken: async (): Promise<{ accessToken: string }> => {
    const currentRefreshToken = storage.getRefreshToken();

    if (!currentRefreshToken) {
      throw new Error("No refresh token available");
    }

    const response = await httpClient.post<{ accessToken: string }>(
      "/auth/refresh",
      {
        refreshToken: currentRefreshToken,
      }
    );

    // Cập nhật token mới
    storage.setToken(response.accessToken);

    return response;
  },

  // Helper: Kiểm tra đã đăng nhập chưa (check client-side)
  isAuthenticated: (): boolean => {
    return !!storage.getToken();
  },
};
