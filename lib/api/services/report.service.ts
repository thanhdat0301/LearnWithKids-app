import { httpClient } from "../core/http";
import {
  StudentReport,
  StudentScoreOverview,
  FinalScoreDetail,
  ReportOverview,
  ProgressData,
  WeakWord,
  SetAnalytics,
  CheckUnlockResponse,
  VocabularySetWithUnlock,
  ExportReportDto,
  ExportReportResponse,
  OverviewStats,
  SkillBreakdown,
  ProgressOverTime,
  WordsAnalysis,
  StudyActivityHeatmap,
  ComprehensiveReport,
} from "../types";

export const reportService = {
  // ==========================================
  // 1. GENERAL REPORTS (Báo cáo tổng quan)
  // ==========================================

  getStudentReport: async (
    studentId: number,
    timeRange: "today" | "week" | "month" = "week"
  ): Promise<StudentReport> => {
    return httpClient.get<StudentReport>(
      `/reports/overview/${studentId}?timeRange=${timeRange}`
    );
  },

  getReportOverview: async (
    studentId: number,
    timeRange?: "week" | "month"
  ): Promise<ReportOverview> => {
    const params = timeRange ? `?timeRange=${timeRange}` : "";
    return httpClient.get<ReportOverview>(
      `/reports/overview/${studentId}${params}`
    );
  },

  // Enhanced Overview cho Parent Dashboard
  getOverviewStats: async (
    studentId: number,
    timeRange: "week" | "month" | "all" = "week"
  ): Promise<OverviewStats> => {
    return httpClient.get<OverviewStats>(
      `/reports/enhanced/overview/${studentId}?timeRange=${timeRange}`
    );
  },

  getComprehensiveReport: async (
    studentId: number,
    timeRange: "week" | "month" | "all" = "week"
  ): Promise<ComprehensiveReport> => {
    return httpClient.get<ComprehensiveReport>(
      `/reports/enhanced/comprehensive/${studentId}?timeRange=${timeRange}`
    );
  },

  // ==========================================
  // 2. SCORES & PROGRESS (Điểm số & Tiến độ)
  // ==========================================

  getStudentScores: async (
    studentId: number
  ): Promise<StudentScoreOverview> => {
    return httpClient.get<StudentScoreOverview>(`/reports/scores/${studentId}`);
  },

  getScoreDetail: async (
    studentId: number,
    vocabularySetId: number
  ): Promise<FinalScoreDetail> => {
    return httpClient.get<FinalScoreDetail>(
      `/reports/scores/${studentId}/${vocabularySetId}`,
      { silentErrors: true }
    );
  },

  getProgressData: async (
    studentId: number,
    days: number = 30
  ): Promise<ProgressData> => {
    return httpClient.get<ProgressData>(
      `/reports/progress/${studentId}?days=${days}`
    );
  },

  // Biểu đồ đường (Line Chart) theo thời gian
  getProgressOverTime: async (
    studentId: number,
    startDate: string,
    endDate: string
  ): Promise<ProgressOverTime> => {
    return httpClient.get<ProgressOverTime>(
      `/reports/enhanced/progress/${studentId}?startDate=${startDate}&endDate=${endDate}`
    );
  },

  // Biểu đồ Heatmap
  getStudyHeatmap: async (
    studentId: number,
    days: number = 90
  ): Promise<StudyActivityHeatmap> => {
    return httpClient.get<StudyActivityHeatmap>(
      `/reports/enhanced/heatmap/${studentId}?days=${days}`
    );
  },

  // Biểu đồ Radar (Kỹ năng)
  getSkillBreakdown: async (
    studentId: number,
    timeRange: "week" | "month" | "all" = "week"
  ): Promise<SkillBreakdown> => {
    return httpClient.get<SkillBreakdown>(
      `/reports/enhanced/skills/${studentId}?timeRange=${timeRange}`
    );
  },

  // ==========================================
  // 3. WORD ANALYSIS (Phân tích từ vựng)
  // ==========================================

  getDetailedAnalytics: async (studentId: number): Promise<SetAnalytics[]> => {
    return httpClient.get<SetAnalytics[]>(`/reports/analytics/${studentId}`);
  },

  getWordsAnalysis: async (
    studentId: number,
    timeRange: "week" | "month" | "all" = "all",
    limit: number = 20
  ): Promise<WordsAnalysis> => {
    return httpClient.get<WordsAnalysis>(
      `/reports/enhanced/words-analysis/${studentId}?timeRange=${timeRange}&limit=${limit}`
    );
  },

  // ==========================================
  // 4. UNLOCK SYSTEM (Hệ thống mở khóa bài học)
  // ==========================================

  checkUnlock: async (
    studentId: number,
    vocabularySetId: number
  ): Promise<CheckUnlockResponse> => {
    return httpClient.post<CheckUnlockResponse>(
      `/reports/enhanced/progress/check-unlock`,
      { studentId, vocabularySetId },
      { silentErrors: true }
    );
  },

  getVocabularySetsWithUnlock: async (
    studentId: number
  ): Promise<VocabularySetWithUnlock[]> => {
    return httpClient.get<VocabularySetWithUnlock[]>(
      `/vocabulary-sets/unlock-status/${studentId}`
    );
  },

  unlockLesson: async (
    studentId: number,
    vocabularySetId: number // ID bài vừa học xong
  ): Promise<CheckUnlockResponse> => {
    return httpClient.post<CheckUnlockResponse>(
      "/reports/enhanced/unlock-next",
      {
        studentId,
        vocabularySetId,
      }
    );
  },

  // ==========================================
  // 5. EXPORT (Xuất báo cáo)
  // ==========================================

  exportReport: async (
    data: ExportReportDto
  ): Promise<ExportReportResponse> => {
    return httpClient.post<ExportReportResponse>(
      `/students/${data.studentId}/export-report`,
      data
    );
  },
};
