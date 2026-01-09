import { ExerciseType, SessionMode } from "./enums";

export interface StartSessionDto {
  studentId: number;
  vocabularySetId: number;
  mode: SessionMode;
  sessionId?: number;
}

export interface SubmitFlashcardDto {
  sessionId: number;
  wordId: number;
  viewed: boolean;
  timeSpent?: number;
}

export interface SubmitExerciseDto {
  sessionId: number;
  wordId: number;
  exerciseType: ExerciseType;
  answer: string;
  isCorrect?: boolean; // 🔥 SRS needs this
  timeSpent?: number; // 🔥 SRS tracking
}

export interface GetNextExerciseDto {
  sessionId: number;
}

export interface CompleteSessionDto {
  sessionId: number;
}

// Pronunciation
export interface CheckPronunciationDto {
  studentId: number;
  wordId: number;
  targetWord: string;
  audioBase64?: string;
}

export interface PronunciationResult {
  score: number;
  targetWord: string;
  recognizedText: string;
  isCorrect: boolean;
  feedback: string;
  xpEarned: number;
}

export interface PronunciationAttempt {
  id: number;
  targetWord: string;
  recognizedText: string;
  score: number;
  xpEarned: number;
  createdAt: string;
  word: {
    english: string;
    vietnamese: string;
    imageUrl?: string;
  };
}

export interface PronunciationHistory {
  studentId: number;
  totalAttempts: number;
  averageScore: number;
  attempts: PronunciationAttempt[];
}

// 🔥 NEW: Wrong Words API Response
export interface WrongWordItem {
  wordId: number;
  english: string;
  vietnamese: string;
  imageUrl?: string;
  audioUrl?: string;
  mistakeCount: number;
}

export interface WrongWordsResponse {
  sessionId: number;
  wrongWordsCount: number;
  wrongWords: WrongWordItem[];
}

export interface SessionStatus {
  sessionId: number;
  studentId: number;
  vocabularySetId: number;
  mode: string;
  totalWords: number;
  currentIndex: number;
  completedWords: number;
  correctCount: number;
  wrongCount: number;
  xpEarned: number;
  duration: number;
  isCompleted: boolean;
  canResume: boolean;
  startTime: string;
  endTime?: string;
}

export interface FlashcardSessionResponse {
  sessionId: number;
  vocabularySetId: number;
  vocabularySetTitle: string;
  flashcards: Array<{
    wordId: number;
    english: string;
    vietnamese: string;
    imageUrl?: string;
    audioUrl?: string;
    example?: string;
  }>;
}

export interface ExerciseQuestion {
  questionId: string;
  wordId: number;
  exerciseType: ExerciseType;
  word: {
    english: string;
    vietnamese: string;
    imageUrl?: string;
    audioUrl?: string;
    example?: string;
  };
  options: string[];
  correctAnswer: string;
}

export interface ExerciseSessionResponse {
  sessionId: number;
  currentQuestion: ExerciseQuestion;
  totalQuestions: number;
  currentQuestionIndex: number;
}

export interface SubmitExerciseResponse {
  isCorrect: boolean;
  correctAnswer: string;
  needsReview: boolean;
  hasNextQuestion: boolean;
  nextQuestion?: ExerciseQuestion;

  // 🔥 SRS-specific fields (review mode)
  explanation?: string;
  earnedXp?: number;
  shouldRequeue?: boolean;
  mistakeCount?: number;
  hasNextExercise?: boolean;
  nextExercise?: ReviewExerciseData;
  feedback?: string;
}

export interface SessionCompleteResponse {
  sessionId: number;
  totalWords: number;
  correctAnswers: number;
  wrongAnswers: number;
  accuracy: number;
  totalXpEarned: number;
  totalTimeSpent: number;
  perfectWords: number;
  masteredWords: number;
  wordsToReview: Array<{
    wordId: number;
    english: string;
    vietnamese: string;
    imageUrl?: string;
    audioUrl?: string;
    example?: string;
    mistakeCount: number;
  }>;
  studentProgress: {
    currentXp: number;
    currentLevel: number;
    currentStreak: number;
  };
  scoreUpdate?: {
    finalScore: number;
    highScore: number;
    isNewHighScore: boolean;
  };
  unlockInfo?: {
    canUnlock: boolean;
    assigned: boolean;
    nextVocabularySetId: number | null;
    nextVocabularySetTitle: string | null;
    nextVocabularySetIcon: string | null;
    message: string;
  };
}

// ==========================================
// 🔥 SMART REVIEW SESSION (SRS-based) - REAL API STRUCTURE
// Based on srs.md from Backend team
// ==========================================

/**
 * Option structure in review exercises
 */
export interface ReviewExerciseOption {
  id: string; // "a", "b", "c", "d"
  text: string; // Display text
  isCorrect: boolean; // True for correct answer
  imageUrl?: string; // For image-based questions
}

/**
 * Exercise data structure for smart review
 * Returned by /start-review and submit responses
 */
export interface ReviewExerciseData {
  wordId: number;
  english: string;
  vietnamese: string;
  imageUrl?: string;
  audioUrl?: string;
  exerciseType:
    | "CHOOSE_MEANING"
    | "LISTEN_CHOOSE_IMAGE"
    | "LOOK_CHOOSE_WORD"
    | "ARRANGE_LETTERS";
  question: string; // Display question text
  options: ReviewExerciseOption[];
}

/**
 * Response from POST /api/learning/session/start-review
 * Returns sessionId AND first exercise immediately
 */
export interface ReviewSessionResponse {
  sessionId: number;
  mode: "EXERCISE" | "FLASHCARD";
  totalWords: number;
  currentIndex: number;
  currentExercise: ReviewExerciseData;
  message?: string; // e.g., "Đã tạo bài ôn tập với 8 từ đến hạn và 2 từ luyện thêm."
}

/**
 * Response from POST /api/learning/session/exercise/submit
 * Includes next exercise if available
 */
export interface ReviewSubmitResponse {
  isCorrect: boolean;
  correctAnswer?: string; // Shown when wrong
  explanation?: string; // Shown when wrong
  earnedXp: number;
  shouldRequeue: boolean; // True if wrong first time
  mistakeCount: number; // 0, 1, or 2
  hasNextExercise: boolean;
  nextExercise?: ReviewExerciseData;
  feedback: string; // "🎉 Chính xác!", "⚠️ Chưa đúng", "❌ Sai rồi!"
}
