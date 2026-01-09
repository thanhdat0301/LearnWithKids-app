import { UserProfile } from "../types";

const KEYS = {
  ACCESS_TOKEN: "accessToken",
  REFRESH_TOKEN: "refreshToken",
  USER_PROFILE: "userProfile",
  STUDENT_STORAGE: "student-storage",
};

export const storage = {
  getToken: (): string | null => {
    if (typeof window === "undefined") return null;
    return localStorage.getItem(KEYS.ACCESS_TOKEN);
  },

  setToken: (token: string): void => {
    if (typeof window === "undefined") return;
    localStorage.setItem(KEYS.ACCESS_TOKEN, token);
  },

  getRefreshToken: (): string | null => {
    if (typeof window === "undefined") return null;
    return localStorage.getItem(KEYS.REFRESH_TOKEN);
  },

  setRefreshToken: (token: string): void => {
    if (typeof window === "undefined") return;
    localStorage.setItem(KEYS.REFRESH_TOKEN, token);
  },

  getUserProfile: (): UserProfile | null => {
    if (typeof window === "undefined") return null;
    const profile = localStorage.getItem(KEYS.USER_PROFILE);
    return profile ? JSON.parse(profile) : null;
  },

  setUserProfile: (user: UserProfile): void => {
    if (typeof window === "undefined") return;
    localStorage.setItem(KEYS.USER_PROFILE, JSON.stringify(user));
  },

  clearAll: (): void => {
    if (typeof window === "undefined") return;
    localStorage.removeItem(KEYS.ACCESS_TOKEN);
    localStorage.removeItem(KEYS.REFRESH_TOKEN);
    localStorage.removeItem(KEYS.USER_PROFILE);
    // Student storage thường do Zustand quản lý, nhưng xóa ở đây cho chắc chắn sạch
    localStorage.removeItem(KEYS.STUDENT_STORAGE);
  },
};
