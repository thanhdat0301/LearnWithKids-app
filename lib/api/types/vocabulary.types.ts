export interface VocabularyWord {
  id?: number;
  english: string;
  vietnamese: string;
  example?: string;
  imageUrl?: string;
  imageType?: "EMOJI" | "UPLOAD" | "UNSPLASH" | "AI_GENERATED" | "LINK";
  audioUrl?: string;
  audioType?: "TTS" | "RECORD" | "UPLOAD";
}

export interface VocabularySet {
  id: number;
  title: string;
  icon: string;
  description: string | null;
  category: string | null;
  difficulty: string | null;
  isPublic: boolean;
  isSystem?: boolean;
  userId: number;
  createdAt: string;
  updatedAt: string;
  words?: VocabularyWord[];
  _count?: {
    words: number;
  };
  learnedWordsCount: number;
  wordsDueCount: number;
  needsReview: boolean;
  masteryLevel: number;
}

// VocabularySet with Progress & Unlock Info
export interface VocabularySetWithProgress extends VocabularySet {
  is_unlocked: boolean;
  unlocked_at: string | null;
  highScore: number | null;
  completedAt: string | null;
  status: "ASSIGNED" | "IN_PROGRESS" | "COMPLETED" | null;
  totalWords: number;
  masteredWords: number;
  inProgressWords: number;
  progressPercentage: number;
}

// DTOs
export interface CreateVocabularySetDto {
  title: string;
  icon: string;
  description?: string;
  category?: string;
  difficulty?: string;
  isPublic?: boolean;
  words: VocabularyWord[];
}

export interface UpdateVocabularySetDto {
  title?: string;
  icon?: string;
  description?: string;
  category?: string;
  difficulty?: string;
}

export interface UpdateWordDto {
  english?: string;
  vietnamese?: string;
  example?: string;
  imageUrl?: string;
  imageType?: "EMOJI" | "UPLOAD" | "UNSPLASH" | "AI_GENERATED" | "LINK";
  audioUrl?: string;
  audioType?: "TTS" | "RECORD" | "UPLOAD";
}

export interface CreateWordDto {
  vocabularySetId: number;
  english: string;
  vietnamese: string;
  example?: string;
  imageUrl?: string;
  imageType?: "EMOJI" | "UPLOAD" | "UNSPLASH" | "AI_GENERATED" | "LINK";
  audioUrl?: string;
  audioType?: "TTS" | "RECORD" | "UPLOAD";
}

export interface CreateWordAIDto {
  vocabularySetId: number;
  english: string;
}

export interface WordPreviewResponse {
  english: string;
  vietnamese: string;
  pronunciation?: string;
  example?: string;
  imageBase64: string;
  audioUrl?: string;
}

export interface DeleteVocabularySetResponse {
  message: string;
  deletedSetId: number;
  deletedWordsCount: number;
  removedAssignmentsCount: number;
}

export interface DeleteWordResponse {
  message: string;
  deletedWordId: number;
  english: string;
  vietnamese: string;
  vocabularySetId: number;
  removedProgressCount: number;
  removedSessionProgressCount: number;
  removedPronunciationAttemptsCount: number;
}

export interface SampleWordsResponse {
  vocabularySetId: number;
  sampleCount: number;
  totalWords: number;
  words: Array<{
    id: number;
    english: string;
    vietnamese: string;
    imageUrl?: string;
  }>;
}

export interface VocabularySetWithUnlock {
  id: number;
  name: string;
  description: string;
  isLocked: boolean;
  unlockRequirement?: {
    requiredScore: number;
    requiredSetId?: number;
    requiredLevel?: number;
  };
  canUnlock: boolean;
  unlockedAt?: string;
}

export interface CheckUnlockResponse {
  canUnlock: boolean;
  currentScore: number;
  requiredScore: number;
  nextVocabularySetId?: number;
  nextVocabularySetTitle?: string;
  nextVocabularySetIcon?: string;
  message: string;
}

// ==========================================
// API Tạo từ vựng theo Topic - Types
// ==========================================

export interface WordSuggestion {
  english: string;
  vietnamese: string;
  type: string; // "Noun", "Verb", "Adjective", etc.
  example: string;
  image_description: string;
}

export interface SuggestWordsByTopicRequest {
  topic: string;
}

export interface CreateWordsByTopicRequest {
  vocabularySetId: number;
  words: WordSuggestion[];
}

export interface CreateWordsByTopicResponse {
  message: string;
  data: VocabularyWord[];
}

export interface UnlockStatusResponse {
  vocabularySetId: number;
  isUnlocked: boolean;
  unlockedAt?: string | null;
  currentScore?: number;
  requiredScore?: number;
}

export interface DraftWord {
  id: string;
  english: string;
  vietnamese: string;
  example?: string;
  imageUrl: string;
  imageFile?: File | null;
  imageBase64?: string | null;
  imageSource: "upload" | "ai" | null;
  audioUrl: string;
  audioFile?: File | null;
  audioSource: "tts" | "recording" | null;
  voiceType?: "MALE" | "FEMALE";
  _suggestionData?: WordSuggestion; // Store original suggestion data for topic-based creation
}

export interface Category {
  value: string;
  label: string;
  emoji: string;
  color: string;
}

// ============================================
// 📁 constants/vocabulary.constants.ts
// ============================================
export const ICON_LIBRARY = [
  "🎮",
  "🎨",
  "🎭",
  "🎪",
  "🎯",
  "🎲",
  "🎸",
  "🎹",
  "🎺",
  "🎻",
  "🏀",
  "⚽",
  "🏈",
  "⚾",
  "🎾",
  "📚",
  "🌟",
  "🎈",
  "🎁",
  "🎄",
  "🐶",
  "🐱",
  "🐼",
  "🦁",
  "🐘",
  "🦒",
  "🦋",
  "🌸",
  "🌺",
  "🌻",
  "🍎",
  "🍌",
  "🍇",
  "🍓",
  "🍕",
  "🎂",
  "🍦",
  "🍪",
  "🚗",
  "✈️",
];

export const CATEGORIES: Category[] = [
  {
    value: "Animals",
    label: "Động vật",
    emoji: "🐾",
    color: "bg-green-50 border-green-200 text-green-700 hover:bg-green-100",
  },
  {
    value: "Colors",
    label: "Màu sắc",
    emoji: "🎨",
    color: "bg-pink-50 border-pink-200 text-pink-700 hover:bg-pink-100",
  },
  {
    value: "Numbers",
    label: "Chữ số",
    emoji: "🔢",
    color: "bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100",
  },
  {
    value: "Food",
    label: "Thức ăn",
    emoji: "🍎",
    color: "bg-orange-50 border-orange-200 text-orange-700 hover:bg-orange-100",
  },
  {
    value: "Family",
    label: "Gia đình",
    emoji: "👨‍👩‍👧‍👦",
    color: "bg-purple-50 border-purple-200 text-purple-700 hover:bg-purple-100",
  },
  {
    value: "Body",
    label: "Cơ thể",
    emoji: "👋",
    color: "bg-red-50 border-red-200 text-red-700 hover:bg-red-100",
  },
  {
    value: "Custom",
    label: "Tùy chỉnh",
    emoji: "⭐",
    color: "bg-yellow-50 border-yellow-200 text-yellow-700 hover:bg-yellow-100",
  },
  {
    value: "Other",
    label: "Khác",
    emoji: "📦",
    color: "bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100",
  },
];

export interface ExistingWord {
  id: number;
  english: string;
  vietnamese: string;
  example?: string;
  imageUrl?: string;
  imageType?: string;
  audioUrl?: string;
  audioType?: string;
}

export type TabType = "info" | "words";
