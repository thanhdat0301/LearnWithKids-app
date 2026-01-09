import { httpClient } from "../core/http";
import {
  StartSessionDto,
  FlashcardSessionResponse,
  ExerciseSessionResponse,
  SubmitFlashcardDto,
  SubmitExerciseDto,
  SubmitExerciseResponse,
  GetNextExerciseDto,
  ExerciseQuestion,
  CompleteSessionDto,
  SessionCompleteResponse,
  CheckPronunciationDto,
  PronunciationResult,
  PronunciationHistory,
  SessionStatus,
} from "../types";
import {
  PracticeSessionResponse,
  StartPracticeSessionDto,
} from "../types/report.types";

export const sessionService = {
  // ==========================================
  // 1. SESSION MANAGEMENT (Quản lý phiên học)
  // ==========================================

  startFlashcard: async (
    data: StartSessionDto
  ): Promise<FlashcardSessionResponse> => {
    return httpClient.post<FlashcardSessionResponse>(
      "/learning/session/flashcard/start",
      data
    );
  },

  startExercise: async (
    data: StartSessionDto
  ): Promise<ExerciseSessionResponse> => {
    return httpClient.post<ExerciseSessionResponse>(
      "/learning/session/exercise/start",
      data
    );
  },

  // Bắt đầu phiên ôn tập các từ yếu (Logic này thuộc về Session dù API gốc để ở Reports)
  startPracticeWeakWords: async (
    data: StartPracticeSessionDto
  ): Promise<PracticeSessionResponse> => {
    return httpClient.post<PracticeSessionResponse>(
      "/learning/session/practice-weak-words",
      data
    );
  },

  completeSession: async (
    data: CompleteSessionDto
  ): Promise<SessionCompleteResponse> => {
    return httpClient.post<SessionCompleteResponse>(
      "/learning/session/complete",
      data
    );
  },

  getSessionStatus: async (
    sessionId: number | string
  ): Promise<SessionStatus> => {
    // Lưu ý: URL backend là số ít 'session', không phải 'sessions'
    return httpClient.get<SessionStatus>(
      `/learning/session/${sessionId}/status`
    );
  },

  // ==========================================
  // 2. INTERACTION FLOW (Tương tác bài học)
  // ==========================================

  submitFlashcard: async (
    data: SubmitFlashcardDto
  ): Promise<{ success: boolean }> => {
    return httpClient.post<{ success: boolean }>(
      "/learning/session/flashcard/submit",
      data
    );
  },

  submitExercise: async (
    data: SubmitExerciseDto
  ): Promise<SubmitExerciseResponse> => {
    return httpClient.post<SubmitExerciseResponse>(
      "/learning/session/exercise/submit",
      data
    );
  },

  getNextQuestion: async (
    data: GetNextExerciseDto
  ): Promise<ExerciseQuestion | null> => {
    return httpClient.post<ExerciseQuestion | null>(
      "/learning/session/exercise/next",
      data
    );
  },

  // ==========================================
  // 3. PRONUNCIATION AI (Chấm điểm phát âm)
  // ==========================================

  /**
   * Check pronunciation hỗ trợ cả 2 cách: Gửi File (Blob) hoặc Base64 string
   */
  checkPronunciation: async (
    data: CheckPronunciationDto,
    audioFile?: File | Blob
  ): Promise<PronunciationResult> => {
    if (audioFile) {
      // 1. Nếu có file, dùng FormData để gửi multipart/form-data
      const formData = new FormData();
      formData.append("studentId", data.studentId.toString());
      formData.append("wordId", data.wordId.toString());
      formData.append("targetWord", data.targetWord);
      formData.append("audioFile", audioFile);

      // Lưu ý: httpClient của chúng ta đã có logic:
      // "Nếu body là FormData thì ĐỪNG set Content-Type: application/json"
      // nên ở đây ta cứ truyền thẳng formData vào là xong.
      return httpClient.post<PronunciationResult>(
        "/pronunciation/check",
        formData
      );
    } else if (data.audioBase64) {
      // 2. Nếu không có file, gửi JSON base64
      return httpClient.post<PronunciationResult>("/pronunciation/check", data);
    } else {
      throw new Error("Yêu cầu phải có audioFile hoặc audioBase64");
    }
  },

  getPronunciationHistory: async (
    studentId: number,
    limit: number = 20
  ): Promise<PronunciationHistory> => {
    return httpClient.get<PronunciationHistory>(
      `/pronunciation/history?studentId=${studentId}&limit=${limit}`
    );
  },
};
