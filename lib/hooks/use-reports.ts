/**
 * React Query Hooks for Reports Page APIs
 *
 * Provides typed hooks for:
 * - Student reports with time filtering
 * - Word history details
 * - AI recommendations
 * - Practice session creation
 * - Report export
 */

"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { apiClient } from "@/lib/api";
import { SessionMode } from "@/lib/api";
import {
  ExportReportDto,
  ExportReportResponse,
  LearningRecommendations,
  PracticeSessionResponse,
  StartPracticeSessionDto,
  StudentReport,
  WordHistory,
} from "../api/types/report.types";

// ===== Query Keys =====
export const reportsKeys = {
  all: ["reports"] as const,
  studentReport: (studentId: number, timeRange: string) =>
    ["reports", "student", studentId, timeRange] as const,
  wordHistory: (studentId: number, wordId: number) =>
    ["reports", "wordHistory", studentId, wordId] as const,
  recommendations: (studentId: number) =>
    ["reports", "recommendations", studentId] as const,
};

// ===== 1. Student Report Hook =====

/**
 * Fetch student report with optional time filtering
 * @param studentId - Student ID
 * @param timeRange - Time period filter (today, week, month)
 * @param enabled - Enable/disable query (default: true)
 */
export function useStudentReport(
  studentId: number,
  timeRange: "today" | "week" | "month" = "week",
  enabled = true
) {
  return useQuery<StudentReport>({
    queryKey: reportsKeys.studentReport(studentId, timeRange),
    queryFn: () => apiClient.getStudentReport(studentId, timeRange),
    enabled: enabled && !!studentId,
    staleTime: 5 * 60 * 1000, // 5 minutes - reports change slowly
    gcTime: 10 * 60 * 1000, // 10 minutes cache
  });
}

// ===== 2. Word History Hook =====

/**
 * Fetch detailed learning history for a specific word
 * @param studentId - Student ID
 * @param wordId - Word ID
 * @param enabled - Enable/disable query (default: false, enable when modal opens)
 */
export function useWordHistory(
  studentId: number,
  wordId: number | null,
  enabled = false
) {
  return useQuery<WordHistory>({
    queryKey: reportsKeys.wordHistory(studentId, wordId || 0),
    queryFn: () => apiClient.getWordHistory(studentId, wordId!),
    enabled: enabled && !!studentId && !!wordId,
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 5 * 60 * 1000,
  });
}

// ===== 3. Recommendations Hook =====

/**
 * Fetch AI-driven learning recommendations
 * @param studentId - Student ID
 * @param enabled - Enable/disable query (default: true)
 */
export function useRecommendations(studentId: number, enabled = true) {
  return useQuery<LearningRecommendations>({
    queryKey: reportsKeys.recommendations(studentId),
    queryFn: () => apiClient.getRecommendations(studentId),
    enabled: enabled && !!studentId,
    staleTime: 10 * 60 * 1000, // 10 minutes - recommendations don't change often
    gcTime: 15 * 60 * 1000,
  });
}

// ===== 4. Start Practice Session Mutation =====

interface UseStartPracticeOptions {
  onSuccess?: (data: PracticeSessionResponse) => void;
  onError?: (error: Error) => void;
}

/**
 * Start a practice session for weak words
 * Automatically navigates to practice page on success
 */
export function useStartPractice(options?: UseStartPracticeOptions) {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation<PracticeSessionResponse, Error, StartPracticeSessionDto>({
    mutationFn: (data) => apiClient.startPracticeWeakWords(data),
    onSuccess: (data) => {
      // Invalidate reports queries (will be updated after practice)
      queryClient.invalidateQueries({
        queryKey: reportsKeys.all,
      });

      // Navigate to practice page
      router.push(`/kids/practice/${data.sessionId}`);

      // Call custom onSuccess
      options?.onSuccess?.(data);
    },
    onError: (error) => {
      console.error("Failed to start practice session:", error);
      options?.onError?.(error);
    },
  });
}

// ===== 5. Export Report Mutation =====

interface UseExportReportOptions {
  onSuccess?: (data: ExportReportResponse) => void;
  onError?: (error: Error) => void;
}

/**
 * Export report as PDF or Excel
 * Automatically downloads the file on success
 */
export function useExportReport(options?: UseExportReportOptions) {
  return useMutation<ExportReportResponse, Error, ExportReportDto>({
    mutationFn: (data) => apiClient.exportReport(data),
    onSuccess: (data) => {
      // Open download URL in new tab
      if (typeof window !== "undefined") {
        window.open(data.downloadUrl, "_blank");
      }

      // Call custom onSuccess
      options?.onSuccess?.(data);
    },
    onError: (error) => {
      console.error("Failed to export report:", error);
      options?.onError?.(error);
    },
  });
}

// ===== Helper Hook: Practice Single Word =====

export function usePracticeSingleWord(
  studentId: number,
  // 🟢 FIX: Dùng SessionMode thay vì string cứng
  mode: SessionMode = SessionMode.EXERCISE
) {
  const startPractice = useStartPractice();

  const practiceWord = (wordId: number) => {
    startPractice.mutate({
      studentId,
      wordIds: [wordId],
      mode, // Bây giờ mode đã đúng kiểu SessionMode
      maxWords: 1,
    });
  };

  return {
    practiceWord,
    isLoading: startPractice.isPending,
    error: startPractice.error,
  };
}

// ===== Helper Hook: Review All Weak Words =====

/**
 * Convenience hook to review all weak words at once
 * @param studentId - Student ID
 * @param weakWords - Array of weak word IDs
 * @param mode - Practice mode (FLASHCARD or EXERCISE)
 * @param maxWords - Maximum words per session (default: 20)
 */
export function useReviewAllWeakWords(
  studentId: number,
  weakWords: number[],
  // 🟢 FIX: Dùng SessionMode thay vì string cứng
  mode: SessionMode = SessionMode.EXERCISE,
  maxWords = 20
) {
  const startPractice = useStartPractice();

  const reviewAll = () => {
    if (weakWords.length === 0) {
      console.warn("No weak words to review");
      return;
    }

    startPractice.mutate({
      studentId,
      wordIds: weakWords,
      mode, // Bây giờ mode đã đúng kiểu SessionMode
      maxWords,
    });
  };

  return {
    reviewAll,
    isLoading: startPractice.isPending,
    error: startPractice.error,
    canReview: weakWords.length > 0,
  };
}
