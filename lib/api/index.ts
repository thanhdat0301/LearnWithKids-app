// 1. Export Types (Để bên ngoài dùng interface)
export * from "./types";
export * from "./types/enums"; // Đảm bảo enums được export

// 2. Export Services (Để bên ngoài gọi API)
export * from "./services/auth.service";
export * from "./services/student.service";
export * from "./services/vocabulary.service";
export * from "./services/session.service";
export * from "./services/report.service";

// 3. Export Singleton Client (Tùy chọn: Backward Compatibility)
// Nếu code cũ của bạn có những chỗ gọi `apiClient.something()`,
// ta có thể tạo một object gom nhóm lại để tránh sửa code UI quá nhiều.

import { authService } from "./services/auth.service";
import { studentService } from "./services/student.service";
import { vocabularyService } from "./services/vocabulary.service";
import { sessionService } from "./services/session.service";
import { reportService } from "./services/report.service";
import { storage } from "./core/storage";

// Tạo object apiClient tương thích ngược với code cũ
export const apiClient = {
  ...authService,
  ...studentService,
  ...vocabularyService,
  ...sessionService,
  ...reportService,
  // Helper methods cũ nếu cần
  getToken: storage.getToken,
  setToken: storage.setToken,
  logout: authService.logout,
};
