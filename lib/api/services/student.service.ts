import { httpClient } from "../core/http";
import { Student, VocabularySetWithProgress } from "../types";
import {
  CategoryProgressResponse,
  DailyStudyTimeResponse,
  LearningRecommendations,
  RecentActivitiesResponse,
  StudentSummaryStats,
  WordHistory,
} from "../types/report.types";

export const studentService = {
  // ==========================================
  // 1. CORE CRUD (Quản lý hồ sơ học sinh)
  // ==========================================

  getAll: async (): Promise<Student[]> => {
    return httpClient.get<Student[]>("/students");
  },

  async getStudents(): Promise<Student[]> {
    return httpClient.get<Student[]>("/students");
  },

  createStudent: async (formData: FormData): Promise<Student> => {
    return httpClient.post<Student>("/students", formData, {
      headers: {},
    });
  },

  updateStudent: async (
    studentId: number,
    formData: FormData
  ): Promise<Student> => {
    return httpClient.put<Student>(`/students/${studentId}`, formData, {
      headers: {},
    });
  },

  deleteStudent: async (studentId: number): Promise<{ message: string }> => {
    return httpClient.delete<{ message: string }>(`/students/${studentId}`);
  },

  // ==========================================
  // 2. ASSIGNMENTS (Giao bài tập)
  // ==========================================

  // Lấy danh sách ID các bộ từ đã gán (dùng để check checkbox)
  getAssignmentIds: async (studentId: number): Promise<number[]> => {
    try {
      const response = await httpClient.get<{
        assignments: Array<{ vocabularySetId: number }>;
      }>(`/students/${studentId}/assignments`);
      return response.assignments?.map((a) => a.vocabularySetId) || [];
    } catch (error) {
      return [];
    }
  },

  // Lấy danh sách bộ từ đã gán KÈM THEO TIẾN ĐỘ (dùng để hiển thị ở trang chủ học sinh)
  getAssignedSetsWithProgress: async (
    studentId: number
  ): Promise<VocabularySetWithProgress[]> => {
    try {
      return await httpClient.get<VocabularySetWithProgress[]>(
        `/students/${studentId}/vocabulary-sets`
      );
    } catch (error) {
      return [];
    }
  },

  assignSet: async (
    studentId: number,
    vocabularySetId: number
  ): Promise<{ message: string }> => {
    return httpClient.post<{ message: string }>(
      `/students/${studentId}/assign`,
      {
        vocabularySetId,
        isAssigned: true,
      }
    );
  },

  unassignSet: async (
    studentId: number,
    vocabularySetId: number
  ): Promise<{ message: string }> => {
    return httpClient.post<{ message: string }>(
      `/students/${studentId}/assign`,
      {
        vocabularySetId,
        isAssigned: false,
      }
    );
  },

  // ==========================================
  // 3. DASHBOARD & ANALYTICS (Thống kê)
  // ==========================================

  getDailyStudyTime: async (
    studentId: number,
    days: number = 7
  ): Promise<DailyStudyTimeResponse> => {
    return httpClient.get<DailyStudyTimeResponse>(
      `/students/${studentId}/daily-study-time?days=${days}`
    );
  },

  getCategoryProgress: async (
    studentId: number
  ): Promise<CategoryProgressResponse> => {
    return httpClient.get<CategoryProgressResponse>(
      `/students/${studentId}/category-progress`
    );
  },

  getRecentActivities: async (
    studentId: number,
    limit: number = 10
  ): Promise<RecentActivitiesResponse> => {
    return httpClient.get<RecentActivitiesResponse>(
      `/students/${studentId}/recent-activities?limit=${limit}`
    );
  },

  getSummaryStats: async (studentId: number): Promise<StudentSummaryStats> => {
    return httpClient.get<StudentSummaryStats>(
      `/students/${studentId}/summary-stats`
    );
  },

  // ==========================================
  // 4. LEARNING SUPPORT (Hỗ trợ học tập)
  // ==========================================

  getRecommendations: async (
    studentId: number
  ): Promise<LearningRecommendations> => {
    return httpClient.get<LearningRecommendations>(
      `/students/${studentId}/recommendations`
    );
  },

  getWordHistory: async (
    studentId: number,
    wordId: number
  ): Promise<WordHistory> => {
    return httpClient.get<WordHistory>(
      `/students/${studentId}/words/${wordId}/history`
    );
  },
};
