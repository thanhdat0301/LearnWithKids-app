import { httpClient } from "../core/http";
import {
  VocabularySet,
  CreateVocabularySetDto,
  UpdateVocabularySetDto,
  VocabularyWord,
  CreateWordDto,
  CreateWordAIDto,
  UpdateWordDto,
  WordPreviewResponse,
  DeleteVocabularySetResponse,
  DeleteWordResponse,
  SampleWordsResponse,
  UnlockStatusResponse,
} from "../types";
import { DifficultyStats, LessonOverview } from "../types/report.types";

// Helper để tạo query string sạch đẹp
const buildParams = (params: Record<string, unknown>) => {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      searchParams.append(key, value.toString());
    }
  });
  return searchParams.toString();
};

export const vocabularyService = {
  // ==========================================
  // 1. SETS MANAGEMENT (Quản lý bộ từ)
  // ==========================================

  getAllSets: async (
    page = 1,
    limit = 10
  ): Promise<{ data: VocabularySet[]; meta: Record<string, unknown> }> => {
    const queryString = buildParams({ page, limit });
    return httpClient.get(`/vocabulary-sets?${queryString}`);
  },

  getSetById: async (setId: number): Promise<VocabularySet> => {
    return httpClient.get<VocabularySet>(`/vocabulary-sets/${setId}`);
  },

  getSetWithWords: async (setId: number): Promise<VocabularySet> => {
    return httpClient.get<VocabularySet>(
      `/vocabulary-sets/${setId}?include=words`
    );
  },

  createSet: async (data: CreateVocabularySetDto): Promise<VocabularySet> => {
    return httpClient.post<VocabularySet>("/vocabulary-sets", data);
  },

  updateSet: async (
    setId: number,
    data: UpdateVocabularySetDto
  ): Promise<VocabularySet> => {
    return httpClient.put<VocabularySet>(`/vocabulary-sets/${setId}`, data);
  },

  deleteSet: async (setId: number): Promise<DeleteVocabularySetResponse> => {
    return httpClient.delete<DeleteVocabularySetResponse>(
      `/vocabulary-sets/${setId}`
    );
  },

  startReviewSession: async (studentId: number, vocabularySetId: number) => {
    return httpClient.post<{ sessionId: number; message: string }>(
      "/learning/start-review",
      { studentId, vocabularySetId }
    );
  },

  // Refactor: Normalize response data + Type safety
  getAssignedStudents: async (setId: number): Promise<number[]> => {
    try {
      // Define unknown structure instead of any
      const response = await httpClient.get<
        | { id: number }[]
        | { students: { id: number }[] }
        | { data: { id: number }[] }
      >(`/vocabulary-sets/${setId}/assigned-students`);

      // Normalize Logic: Ưu tiên check Array trước
      if (Array.isArray(response)) {
        return response.map((s) => s.id);
      }

      if ("students" in response && Array.isArray(response.students)) {
        return response.students.map((s) => s.id);
      }

      if ("data" in response && Array.isArray(response.data)) {
        return response.data.map((s) => s.id);
      }

      return [];
    } catch (error) {
      console.warn(`[getAssignedStudents] Failed for set ${setId}`, error);
      return []; // Giữ logic cũ trả về mảng rỗng để không crash UI, nhưng cần log warning
    }
  },

  // ==========================================
  // 2. WORDS MANAGEMENT (Quản lý từ vựng)
  // ==========================================

  createWord: async (data: CreateWordDto): Promise<VocabularyWord> => {
    return httpClient.post<VocabularyWord>("/words", data);
  },

  createWordAuto: async (data: CreateWordAIDto): Promise<VocabularyWord> => {
    return httpClient.post<VocabularyWord>("/words/auto", data);
  },

  updateWord: async (
    wordId: number,
    data: UpdateWordDto
  ): Promise<VocabularyWord> => {
    return httpClient.put<VocabularyWord>(`/words/${wordId}`, data);
  },

  deleteWord: async (wordId: number): Promise<DeleteWordResponse> => {
    return httpClient.delete<DeleteWordResponse>(`/words/${wordId}`);
  },

  generatePreview: async (word: string): Promise<WordPreviewResponse> => {
    return httpClient.post<WordPreviewResponse>("/words/preview", { word });
  },

  // ==========================================
  // 3. MEDIA UPLOAD (Upload ảnh/audio)
  // ==========================================

  /**
   * Refactor: Sử dụng httpClient thay vì fetch thủ công.
   * Lý do: Để tận dụng Interceptor (Refresh token, Global error handling).
   * Lưu ý: Khi gửi FormData, browser tự động set Content-Type là multipart/form-data kèm boundary.
   * Nếu httpClient của bạn set mặc định 'application/json', bạn cần override headers.
   */
  uploadFile: async (formData: FormData): Promise<{ url: string }> => {
    return httpClient.post<{ url: string }>("/upload", formData, {});
  },

  // ==========================================
  // 4. OVERVIEW & STATS
  // ==========================================

  getLessonOverview: async (
    vocabularySetId: number
  ): Promise<LessonOverview> => {
    return httpClient.get<LessonOverview>(
      `/vocabulary-sets/${vocabularySetId}/overview`
    );
  },

  getSampleWords: async (
    vocabularySetId: number,
    count: number = 3
  ): Promise<SampleWordsResponse> => {
    const queryString = buildParams({ count });
    return httpClient.get<SampleWordsResponse>(
      `/vocabulary-sets/${vocabularySetId}/sample?${queryString}`
    );
  },

  getDifficultyStats: async (
    vocabularySetId: number
  ): Promise<DifficultyStats> => {
    return httpClient.get<DifficultyStats>(
      `/vocabulary-sets/${vocabularySetId}/difficulty-stats`
    );
  },

  // Thay any[] bằng UnlockStatusResponse[]
  getUnlockStatus: async (
    studentId: number
  ): Promise<UnlockStatusResponse[]> => {
    return httpClient.get<UnlockStatusResponse[]>(
      `/vocabulary-sets/unlock-status/${studentId}`
    );
  },

  // ==========================================
  // 5. TOPIC-BASED WORD GENERATION
  // ==========================================

  /**
   * Step 1: Generate word suggestions by topic (TEXT ONLY)
   * @param topic - Vietnamese topic (e.g., "Động vật trong rừng")
   * @returns Array of word suggestions with text data only
   */
  suggestWordsByTopic: async (
    topic: string
  ): Promise<import("../types").WordSuggestion[]> => {
    return httpClient.post<import("../types").WordSuggestion[]>(
      "/words/suggest-by-topic",
      { topic }
    );
  },

  /**
   * Step 2: Create words with images and audio from selected suggestions
   * @param vocabularySetId - ID of the vocabulary set
   * @param words - Array of selected word suggestions
   * @returns Response with created words (including imageUrl and audioUrl)
   */
  createWordsByTopic: async (
    vocabularySetId: number,
    words: import("../types").WordSuggestion[]
  ): Promise<import("../types").CreateWordsByTopicResponse> => {
    return httpClient.post<import("../types").CreateWordsByTopicResponse>(
      "/words/create-by-topic",
      { vocabularySetId, words }
    );
  },

  // ==========================================
  // 6. SRS (Spaced Repetition System)
  // ==========================================

  /**
   * Get number of words due for review for a student in a vocabulary set
   * @param studentId - ID of the student
   * @param vocabularySetId - ID of the vocabulary set
   * @returns Count of words that need review today
   *
   * 🔥 FALLBACK: This is optional - used only for word preview
   */
  getDueReviewCount: async (
    studentId: number,
    vocabularySetId: number
  ): Promise<{
    count: number;
    dueWords: Array<{ wordId: number; english: string; nextReviewAt: string }>;
  }> => {
    try {
      const queryString = buildParams({ studentId, vocabularySetId });
      const response = await httpClient.get<{
        count: number;
        vocabularySetId: number;
        words: Array<{
          // BE trả về 'words', không phải 'dueWords'
          wordId: number;
          english: string;
          nextReviewAt: string;
        }>;
      }>(`/learning/session/review/due-count?${queryString}`);

      return {
        count: response.count,
        dueWords: response.words,
      };
    } catch {
      console.warn(
        "getDueReviewCount endpoint not available, using props data"
      );
      return {
        count: 0,
        dueWords: [],
      };
    }
  },

  /**
   * Start a smart review session (SRS-based)
   * @param studentId - ID of the student
   * @param vocabularySetId - ID of the vocabulary set
   * @returns Session data with FIRST EXERCISE included
   *
   * 🔥 NEW API: Returns sessionId + currentExercise immediately
   * FE không cần gọi thêm API để lấy câu hỏi đầu tiên
   */
  startSmartReview: async (
    studentId: number,
    vocabularySetId: number
  ): Promise<{
    sessionId: number;
    mode: "EXERCISE" | "FLASHCARD";
    totalWords: number;
    currentIndex: number;
    currentExercise?: {
      wordId: number;
      exerciseType: string;
      question: {
        text?: string;
        audioUrl?: string;
        imageUrl?: string;
      };
      options: Array<{
        id: string;
        value: string;
        imageUrl?: string;
      }>;
      correctAnswerId: string;
    };
    message?: string;
  }> => {
    try {
      const response = await httpClient.post<{
        sessionId: number;
        mode: "EXERCISE" | "FLASHCARD";
        totalWords: number;
        currentIndex: number;
        currentExercise?: {
          wordId: number;
          exerciseType: string;
          question: {
            text?: string;
            audioUrl?: string;
            imageUrl?: string;
          };
          options: Array<{
            id: string;
            value: string;
            imageUrl?: string;
          }>;
          correctAnswerId: string;
        };
        message?: string;
      }>("/learning/session/start-review", { studentId, vocabularySetId });
      return response;
    } catch (error) {
      console.error("❌ [startSmartReview] Failed:", error);
      throw error;
    }
  },

  /**
   * Get wrong words from a completed session
   * @param sessionId - ID of the learning session
   * @returns List of words that student answered incorrectly
   *
   * 🔥 NEW API: For review phase after lesson completion
   */
  getWrongWords: async (
    sessionId: number
  ): Promise<import("../types").WrongWordsResponse> => {
    try {
      const response = await httpClient.get<
        import("../types").WrongWordsResponse
      >(`/learning/session/${sessionId}/wrong-words`);
      return response;
    } catch (error) {
      console.error("❌ [getWrongWords] Failed:", error);
      // Fallback: Return empty array instead of throwing
      return {
        sessionId,
        wrongWordsCount: 0,
        wrongWords: [],
      };
    }
  },
};
