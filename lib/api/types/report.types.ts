import { ExerciseType, SessionMode } from "./enums";

// Overview & Progress
export interface LessonOverview {
  id: number;
  title: string;
  description: string;
  icon: string;
  category: string;
  difficulty: string;
  isPublic: boolean;
  totalWords: number;
  estimatedTime: number;
  xpReward: number;
  creator?: { name: string };
  createdAt: string;
  updatedAt: string;
}

export interface StudentProgress {
  studentId: number;
  vocabularySetId: number;
  totalWords: number;
  newWords: number;
  learningWords: number;
  reviewingWords: number;
  masteredWords: number;
  completionRate: number;
  masteryRate: number;
  totalSessions: number;
  totalTimeSpent: number;
  averageAccuracy: number;
  lastSessionDate?: string;
  lastSessionScore?: number;
  highScore: number;
  currentStreak: number;
  wordsNeedReview: number;
}

export interface WordProgress {
  wordId: number;
  english: string;
  vietnamese: string;
  imageUrl?: string;
  status: "NEW" | "LEARNING" | "REVIEWING" | "MASTERED";
  correctCount: number;
  wrongCount: number;
  accuracy: number;
  proficiency: number;
  nextReviewDate?: string;
  lastAttemptDate?: string;
  lastAttemptCorrect?: boolean;
}

export interface WordLevelProgress {
  studentId: number;
  vocabularySetId: number;
  total: number;
  words: WordProgress[];
}

export interface DifficultyStats {
  vocabularySetId: number;
  difficulty: string;
  stats: {
    totalAttempts: number;
    averageAccuracy: number;
    averageCompletionTime: number;
    hardestWords: Array<{
      wordId: number;
      english: string;
      vietnamese: string;
      wrongRate: number;
    }>;
    easiestWords: Array<{
      wordId: number;
      english: string;
      vietnamese: string;
      correctRate: number;
    }>;
  };
}

// Daily Data
export interface DailyStudyTimeData {
  date: string;
  dayOfWeek: string;
  totalMinutes: number;
  sessionCount: number;
  vocabularySets: Array<{
    setId: number;
    setTitle: string;
    minutes: number;
  }>;
}

export interface DailyStudyTimeResponse {
  studentId: number;
  startDate: string;
  endDate: string;
  dailyData: DailyStudyTimeData[];
  totalMinutes: number;
  averagePerDay: number;
}

// Category Progress
export interface CategoryProgressData {
  category: string;
  icon: string;
  totalSets: number;
  completedSets: number;
  completionRate: number;
  masteryRate: number;
  totalWords: number;
  masteredWords: number;
  totalTimeSpent: number;
  averageScore: number;
}

export interface CategoryProgressResponse {
  studentId: number;
  categories: CategoryProgressData[];
}

// Recent Activities
export interface RecentActivity {
  id: number;
  type: "SESSION_COMPLETE" | "WORD_MASTERED" | "ACHIEVEMENT" | "STREAK";
  timestamp: string;
  vocabularySet: {
    id: number;
    title: string;
    icon: string;
  };
  session?: {
    id: number;
    mode: "FLASHCARD" | "EXERCISE";
    duration: number;
    score: number;
    xpEarned: number;
  };
  achievement?: {
    type: string;
    title: string;
    description: string;
    icon: string;
  };
  description: string;
  timeAgo: string;
}

export interface RecentActivitiesResponse {
  studentId: number;
  activities: RecentActivity[];
}

// Student Summary
export interface StudentSummaryStats {
  studentId: number;
  totalStudyTime: number;
  studyTimeThisWeek: number;
  studyTimeThisMonth: number;
  averageSessionDuration: number;
  totalSessions: number;
  sessionsThisWeek: number;
  sessionsThisMonth: number;
  totalVocabularySets: number;
  completedSets: number;
  overallAccuracy: number;
  averageScore: number;
  highestScore: number;
  lowestScore: number;
  totalWordsLearned: number;
  totalWordsMastered: number;
  wordsNeedReview: number;
  totalUniqueWords: number;
  currentStreak: number;
  longestStreak: number;
  lastStudyDate: string | null;
  totalXpEarned: number;
  level: number;
  nextLevelXp: number;
  achievementsUnlocked: number;
  accuracyTrend: "UP" | "DOWN" | "STABLE";
  studyTimeTrend: "UP" | "DOWN" | "STABLE";
}

// Reports
export interface StudentReportParams {
  studentId: number;
  timeRange?: "today" | "week" | "month";
}

export interface FinalScoreDetail {
  studentId: number;
  vocabularySetId: number;
  setName: string;
  accuracyScore: number;
  proficiencyScore: number;
  streakBonus: number;
  finalScore: number;
  highScore: number;
  accuracy: number;
  proficiency: number;
  currentStreak: number;
  lastPlayedAt?: string;
  timesPlayed: number;
}

export interface StudentScoreOverview {
  studentId: number;
  studentName: string;
  scores: Array<{
    vocabularySetId: number;
    setName: string;
    finalScore: number;
    highScore: number;
    lastPlayedAt?: string;
  }>;
  averageScore: number;
  totalSets: number;
}

export interface ReportOverview {
  totalStudyMinutes: number;
  totalXP: number;
  currentStreak: number;
  masteredWords: number;
  badges: Array<{
    id: string;
    name: string;
    icon: string;
    earnedAt: string;
  }>;
}

export interface ProgressData {
  days: Array<{
    date: string;
    xpEarned: number;
    minutesStudied: number;
    wordsLearned: number;
  }>;
  totalXP: number;
  totalMinutes: number;
  totalWords: number;
}

export interface VocabularyStats {
  total: number;
  mastered: number;
  learning: number;
  weak: number;
}

export interface WeakWord {
  wordId: number;
  english: string;
  vietnamese: string;
  imageUrl?: string;
  mistakes: number;
  lastAttemptAt: string;
  status: "learning" | "weak";
  proficiency?: number;
  mistakeCount?: number;
  lastPracticedAt?: string;
}

export interface StudentReport {
  studentId: number;
  studentName: string;
  currentStreak: number;
  longestStreak: number;
  dailyActivities: Array<{
    date: string;
    minutes: number;
    wordsLearned: number;
    sessionsCompleted: number;
  }>;
  vocabularyStats: VocabularyStats;
  weakWords: WeakWord[];
  studyDaysThisMonth: number;
  averageAccuracy: number;
  weeklyGoalProgress: number;
  totalMinutesThisMonth: number;
}

// Word History
export interface WordAttempt {
  id: number;
  attemptedAt: string;
  exerciseType: ExerciseType;
  isCorrect: boolean;
  userAnswer?: string;
  correctAnswer: string;
  timeSpent: number;
  sessionId: number;
}

export interface StatusChange {
  status: "NEW" | "LEARNING" | "REVIEWING" | "MASTERED" | "WEAK";
  changedAt: string;
  triggeredBy: "session_complete" | "time_decay" | "mistakes";
}

export interface WordHistory {
  wordId: number;
  english: string;
  vietnamese: string;
  imageUrl?: string;
  audioUrl?: string;
  totalAttempts: number;
  correctCount: number;
  wrongCount: number;
  accuracy: number;
  statusHistory: StatusChange[];
  attempts: WordAttempt[];
  nextReviewDate?: string;
  daysUntilReview?: number;
}

// Parent Dashboard Enhanced
export interface OverviewStats {
  studentId: number;
  studentName: string;
  avatar: string;
  totalWordsLearned: number;
  totalWordsInProgress: number;
  completionRate: number;
  totalStudyMinutes: number;
  averageMinutesPerDay: number;
  studyDaysCount: number;
  currentStreak: number;
  longestStreak: number;
  streakLastUpdated: string;
}

export interface SkillBreakdown {
  pronunciation: number;
  vocabulary: number;
  listening: number;
  reading: number;
  overallScore: number;
}

export interface ProgressOverTime {
  studentId: number;
  startDate: string;
  endDate: string;
  dailyProgress: Array<{
    date: string;
    pronunciationScore: number;
    vocabularyScore: number;
    listeningScore: number;
    readingScore: number;
    studyMinutes: number;
    wordsLearned: number;
  }>;
}

export interface WordsAnalysis {
  studentId: number;
  masteredWords: Array<{
    wordId: number;
    english: string;
    vietnamese: string;
    imageUrl?: string;
    category: string;
    masteredAt: string;
    averageScore: number;
    totalAttempts: number;
    consecutiveCorrect: number;
  }>;
  masteredCount: number;
  weakWords: Array<{
    wordId: number;
    english: string;
    vietnamese: string;
    imageUrl?: string;
    category: string;
    averageScore: number;
    totalAttempts: number;
    correctCount: number;
    wrongCount: number;
    accuracy: number;
    weakestExerciseType: string;
    lastAttemptAt: string;
    lastAttemptScore: number;
    needsReview: boolean;
    recommendedPractice: string;
  }>;
  weakWordsCount: number;
  improvementRate: number;
  masteryRate: number;
}

export interface StudyActivityHeatmap {
  studentId: number;
  startDate: string;
  endDate: string;
  heatmapData: Array<{
    date: string;
    dayOfWeek: number;
    studyMinutes: number;
    sessionCount: number;
    wordsLearned: number;
    intensityLevel: number;
  }>;
  totalDaysStudied: number;
  longestStreak: number;
}

export interface ComprehensiveReport {
  overview: OverviewStats;
  skillBreakdown: SkillBreakdown;
  progressOverTime: ProgressOverTime;
  wordsAnalysis: WordsAnalysis;
  studyHeatmap: StudyActivityHeatmap;
  generatedAt: string;
}

export interface ExportReportResponse {
  reportId?: string;
  downloadUrl: string;
  expiresAt: string;
  fileName: string;
  fileSize?: number;
}

export interface StartPracticeSessionDto {
  studentId: number;
  wordIds: number[];
  mode: SessionMode; // Cần import từ enum
  maxWords?: number;
  includeReview?: boolean;
}

export interface PracticeSessionResponse {
  sessionId: number;
  message: string;
  totalWords: number;
  mode: SessionMode;
  questions: any[];
}

export interface LearningRecommendations {
  studentId: number;
  generatedAt: string;
  weakWords: Array<{
    id: number;
    english: string;
    vietnamese: string;
    reason: string; // e.g., "Sai 3 lần liên tiếp"
  }>;
  suggestedSets: Array<{
    id: number;
    title: string;
    icon: string;
    reason: string; // e.g., "Phù hợp với sở thích Animals"
  }>;
  generalAdvice: string; // AI Text advice
}

export interface ExportReportDto {
  studentId: number;
  timeRange: "today" | "week" | "month";
  format: "pdf" | "excel";
}
