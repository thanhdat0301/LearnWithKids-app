"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import {
  apiClient,
  type VocabularyWord,
  type VocabularySet,
  SessionMode,
  ExerciseType,
  type SessionCompleteResponse,
} from "@/lib/api";
import { useStudentStore } from "@/lib/store/student-store";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, Trophy, BookOpen, PlayCircle } from "lucide-react";

// --- IMPORTS CÁC COMPONENT CON ---
// Đảm bảo đường dẫn import đúng với cấu trúc dự án của bạn
import FlashcardLearning from "@/components/features/lesson/FlashcardLearning";
import ChooseMeaningExercise from "@/components/features/lesson/ChooseMeaningExercise";
import ListenChooseImageExercise from "@/components/features/lesson/ListenChooseImageExercise";
import ListenRepeatExercise from "@/components/features/lesson/ListenRepeatExercise";
import LookChooseWordExercise from "@/components/features/lesson/LookChooseWordExercise";
import ReviewWords from "@/components/features/lesson/ReviewWords";
import VictoryScreen from "@/components/features/lesson/VictoryScreen";
import ArrangeLettersExercise from "@/components/features/lesson/ArrangeLettersExercise";
import SmartReviewExercise from "@/components/features/lesson/SmartReviewExercise";

// --- TYPES ---
// Local type matching actual API response (supports both old and new formats)
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type CurrentExerciseData = any; // Will be validated by SmartReviewExercise component
type Phase =
  | "loading"
  | "flashcard"
  | "flashcard-complete" // Màn hình chuyển tiếp quan trọng
  | "exercise-1"
  | "exercise-2"
  | "exercise-3"
  | "exercise-arrange"
  | "exercise-4"
  | "review"
  | "smart-review" // 🔥 NEW: Chế độ ôn tập thông minh
  | "victory";

interface WordProgress {
  word: VocabularyWord;
  correctCount: number;
  wrongCount: number;
  needsReview: boolean;
}

// --- SUB-COMPONENTS (UI Helper) ---

// 1. Màn hình Loading "Sân bay/Bầu trời"
const LoadingScreen = () => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    className="min-h-screen bg-[#87CEEB] flex flex-col items-center justify-center font-rounded overflow-hidden relative"
  >
    {/* Mây trôi nền */}
    <motion.div
      initial={{ x: -100 }}
      animate={{ x: "100vw" }}
      transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
      className="absolute top-20 left-0 text-white/40 text-9xl"
    >
      ☁️
    </motion.div>
    <div className="absolute bottom-20 right-10 text-white/30 text-8xl">☁️</div>

    <div className="bg-white/90 backdrop-blur-md p-8 rounded-[3rem] shadow-2xl flex flex-col items-center border-4 border-white max-w-sm mx-4 text-center">
      <div className="relative mb-6">
        <div className="absolute inset-0 bg-blue-400 rounded-full blur-xl opacity-20 animate-ping"></div>
        <Loader2 className="w-16 h-16 text-[#0288D1] animate-spin relative z-10" />
      </div>
      <h2 className="text-2xl font-[900] text-[#0277BD] uppercase tracking-wide">
        Đang chuẩn bị...
      </h2>
      <p className="text-[#4FC3F7] font-bold mt-2 animate-bounce">
        Bé chờ xíu nhé! 🚀
      </p>
    </div>
  </motion.div>
);

// 2. Màn hình Chuyển tiếp (Sau khi học xong Flashcard)
const IntermissionScreen = ({
  onReview,
  onStart,
}: {
  onReview: () => void;
  onStart: () => void;
}) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.9 }}
    animate={{ opacity: 1, scale: 1 }}
    exit={{ opacity: 0, y: -50 }}
    className="min-h-screen bg-[#AED581] flex items-center justify-center p-4 font-rounded relative overflow-hidden"
  >
    {/* Decor */}
    <div className="absolute inset-0 pointer-events-none opacity-50">
      <div className="absolute top-10 left-10 text-white text-8xl">🌿</div>
      <div className="absolute bottom-10 right-10 text-white text-8xl">🌱</div>
    </div>

    <div className="max-w-md w-full bg-[#FFF9C4] rounded-[3rem] p-8 shadow-[0_20px_0_rgba(0,0,0,0.1)] border-[8px] border-white text-center relative z-10">
      {/* Icon Cúp */}
      <div className="w-24 h-24 bg-[#FFF176] rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner border-4 border-white">
        <Trophy size={48} className="text-[#FBC02D] drop-shadow-md" />
      </div>

      <h1 className="text-4xl font-[900] text-[#F57F17] mb-2 uppercase tracking-tight">
        Tuyệt Vời!
      </h1>
      <p className="text-[#F9A825] font-bold text-lg mb-8 leading-relaxed">
        Bé đã xem hết thẻ hình rồi.
        <br />
        Giờ mình cùng chơi trò chơi nhé?
      </p>

      <div className="space-y-4">
        <button
          onClick={onStart}
          className="w-full group bg-[#66BB6A] hover:bg-[#43A047] text-white font-[900] text-xl py-5 px-6 rounded-2xl transition-all shadow-[0_6px_0_#2E7D32] active:shadow-none active:translate-y-2 border-2 border-[#A5D6A7] flex items-center justify-center gap-3"
        >
          <PlayCircle size={28} strokeWidth={3} />
          <span>Bắt Đầu Chơi</span>
        </button>

        <button
          onClick={onReview}
          className="w-full bg-white hover:bg-gray-50 text-[#8D6E63] font-[800] py-4 px-6 rounded-2xl transition-all shadow-[0_4px_0_#D7CCC8] active:shadow-none active:translate-y-1 border-2 border-[#EFEBE9] flex items-center justify-center gap-2"
        >
          <BookOpen size={24} />
          <span>Xem lại thẻ hình</span>
        </button>
      </div>
    </div>
  </motion.div>
);

// --- MAIN COMPONENT ---
export default function LessonGamePage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const lessonId = parseInt(params.id as string);
  const mode = searchParams.get("mode");
  const selectedStudent = useStudentStore((state) => state.selectedStudent);

  // State quản lý Game Phase
  const [phase, setPhase] = useState<Phase>("loading");
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  // Data State
  const [vocabularySet, setVocabularySet] = useState<VocabularySet | null>(
    null
  );
  const [words, setWords] = useState<VocabularyWord[]>([]);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [wordProgress, setWordProgress] = useState<Map<number, WordProgress>>(
    new Map()
  );
  const [reviewWords, setReviewWords] = useState<VocabularyWord[]>([]);
  const [sessionResults, setSessionResults] =
    useState<SessionCompleteResponse | null>(null);

  // 🔥 NEW: Smart Review State
  const [currentExercise, setCurrentExercise] =
    useState<CurrentExerciseData | null>(null);
  const [reviewProgress, setReviewProgress] = useState({
    currentIndex: 0,
    totalWords: 0,
  });

  // 🔥 FIX: Handle missing data redirect in useEffect (not in render)
  // Only check after initial load is complete
  useEffect(() => {
    if (
      !isInitialLoad &&
      phase === "smart-review" &&
      (!sessionId || !currentExercise)
    ) {
      console.error(
        "❌ Missing sessionId or currentExercise, redirecting to map"
      );
      console.log("Debug values:", {
        isInitialLoad,
        phase,
        sessionId,
        currentExercise: currentExercise ? "exists" : "null",
      });
      router.push("/kids/map");
    }
  }, [isInitialLoad, phase, sessionId, currentExercise, router]);

  // --- LOGIC 1: Init Progress Tracking ---
  const initWordProgress = useCallback((wordList: VocabularyWord[]) => {
    const progressMap = new Map<number, WordProgress>();
    wordList.forEach((word) => {
      if (word.id) {
        progressMap.set(word.id, {
          word,
          correctCount: 0,
          wrongCount: 0,
          needsReview: false,
        });
      }
    });
    setWordProgress(progressMap);
  }, []);

  // --- LOGIC 2: Load Data & Auth Check ---
  useEffect(() => {
    if (typeof window === "undefined") return;

    const checkAuthAndLoad = async () => {
      // Check Auth thủ công (như đã discuss)
      if (!selectedStudent) {
        const rawStorage = localStorage.getItem("student-storage");
        let hasPendingData = false;
        if (rawStorage) {
          try {
            const parsed = JSON.parse(rawStorage);
            if (parsed.state && parsed.state.selectedStudent)
              hasPendingData = true;
          } catch {}
        }
        if (hasPendingData) return;
        alert("Ba mẹ hãy chọn bé trước khi bắt đầu bài học nhé!");
        router.push("/select-profile");
        return;
      }

      try {
        // Load Lesson Data
        const set = await apiClient.getSetWithWords(lessonId);
        setVocabularySet(set);

        if (!set.words || set.words.length === 0) {
          alert("Bài học này hiện chưa có từ vựng!");
          router.push("/kids/map");
          return;
        }
        setWords(set.words);
        initWordProgress(set.words);

        // Chế độ Ôn tập (Review Mode)
        if (mode === "review") {
          try {
            console.log("🔍 Starting smart review for lesson:", lessonId);
            const reviewSession = await apiClient.startSmartReview(
              selectedStudent.id,
              lessonId
            );
            console.log("✅ Smart review response:", reviewSession);
            console.log("🔍 Detailed check:", {
              hasResponse: !!reviewSession,
              totalWords: reviewSession?.totalWords,
              hasCurrentExercise: !!reviewSession?.currentExercise,
              currentExerciseType: reviewSession?.currentExercise?.exerciseType,
              sessionId: reviewSession?.sessionId,
            });

            // 🔥 CASE 1: Không có từ cần ôn (totalWords = 0 hoặc currentExercise null)
            if (
              !reviewSession ||
              reviewSession.totalWords === 0 ||
              !reviewSession.currentExercise
            ) {
              console.warn("⚠️ No words to review, redirecting to map");
              alert(
                "🎉 Tuyệt vời! Không còn từ nào cần ôn tập. Hãy học lại bài để cải thiện điểm số nhé!"
              );
              setIsInitialLoad(false);
              router.push("/kids/map");
              return;
            }

            // 🔥 CASE 2: Có từ cần ôn VÀ có currentExercise → Start smart review
            if (reviewSession.totalWords > 0 && reviewSession.currentExercise) {
              console.log("✅ Valid smart review session, setting up...");
              const newId = reviewSession.sessionId.toString();
              setSessionId(newId);

              // 🔥 NEW: Save exercise data for SmartReviewExercise
              // Now supports both old and new API formats
              setCurrentExercise(reviewSession.currentExercise);
              setReviewProgress({
                currentIndex: reviewSession.currentIndex || 0,
                totalWords: reviewSession.totalWords,
              });

              // 🔥 FIX: Include studentId in key to prevent session collision
              const sessionKey = `active_session_${selectedStudent.id}_${lessonId}`;
              sessionStorage.setItem(sessionKey, newId);
              sessionStorage.setItem("review_mode", "true");

              setPhase("smart-review"); // 🔥 NEW: Use new phase
              setIsInitialLoad(false); // Mark as loaded
              return;
            }

            // 🔥 CASE 3: Fallback - Invalid response
            console.warn(
              "⚠️ Smart review response invalid, fallback to normal mode",
              {
                totalWords: reviewSession?.totalWords,
                hasCurrentExercise: !!reviewSession?.currentExercise,
              }
            );
            setIsInitialLoad(false);
          } catch (error) {
            console.error(
              "❌ Smart review failed, falling back to normal exercises:",
              error
            );
            // 🔥 FIX: Set isInitialLoad even on error
            setIsInitialLoad(false);
            // Fallback: Tiếp tục chạy xuống chế độ học bình thường
          }
        }

        // Chế độ học bình thường (Resume hoặc New)
        // 🔥 FIX: Include studentId in key to prevent session collision between students
        const sessionKey = `active_session_${selectedStudent.id}_${lessonId}`;
        const phaseKey = `active_phase_${selectedStudent.id}_${lessonId}`;

        const savedSessionId = sessionStorage.getItem(sessionKey);
        const savedPhase = sessionStorage.getItem(phaseKey) as Phase | null;
        let resumed = false;

        if (savedSessionId) {
          try {
            const status = await apiClient.getSessionStatus(savedSessionId);
            if (status && status.canResume) {
              setSessionId(savedSessionId);
              if (status.mode === SessionMode.FLASHCARD) {
                setPhase("flashcard");
              } else {
                setPhase(savedPhase || "exercise-1");
              }
              resumed = true;
            } else {
              sessionStorage.removeItem(sessionKey);
              sessionStorage.removeItem(phaseKey);
            }
          } catch {
            sessionStorage.removeItem(sessionKey);
          }
        }

        if (!resumed) {
          const flashcardSession = await apiClient.startFlashcard({
            studentId: selectedStudent.id,
            vocabularySetId: lessonId,
            mode: SessionMode.FLASHCARD,
          });
          const newId = flashcardSession.sessionId.toString();
          setSessionId(newId);
          sessionStorage.setItem(sessionKey, newId);
          setPhase("flashcard");
        }

        // Mark initial load as complete
        setIsInitialLoad(false);
      } catch (error) {
        console.error("Error loading lesson:", error);
        setIsInitialLoad(false);
        router.push("/kids/map");
      }
    };

    checkAuthAndLoad();
  }, [lessonId, selectedStudent, router, initWordProgress, mode]);

  // Save phase state
  // 🔥 FIX: Include studentId in key to prevent session collision
  useEffect(() => {
    if (phase !== "loading" && phase !== "victory" && selectedStudent) {
      const phaseKey = `active_phase_${selectedStudent.id}_${lessonId}`;
      sessionStorage.setItem(phaseKey, phase);
    }
  }, [phase, lessonId, selectedStudent]);

  // --- HANDLERS ---

  const handleStartExercises = async () => {
    if (!sessionId || !selectedStudent) return;
    try {
      await apiClient.startExercise({
        sessionId: Number(sessionId),
        studentId: selectedStudent.id,
        vocabularySetId: lessonId,
        mode: SessionMode.EXERCISE,
      });
      setPhase("exercise-1");
    } catch (error) {
      console.error("Lỗi start exercises:", error);
      setPhase("exercise-1"); // Fallback
    }
  };

  const handleExerciseAnswer = async (
    wordId: number,
    isCorrect: boolean,
    type: ExerciseType = ExerciseType.CHOOSE_MEANING
  ) => {
    // Update local stats
    setWordProgress((prev) => {
      const newMap = new Map(prev);
      const progress = newMap.get(wordId);
      if (progress) {
        if (isCorrect) progress.correctCount++;
        else {
          progress.wrongCount++;
          if (progress.wrongCount >= 2) progress.needsReview = true;
        }
        newMap.set(wordId, progress);
      }
      return newMap;
    });

    // Submit to API
    if (sessionId && selectedStudent) {
      try {
        await apiClient.submitExercise({
          sessionId: Number(sessionId),
          wordId,
          exerciseType: type,
          answer: isCorrect ? "correct" : "wrong",
        });
      } catch {}
    }
  };

  const handleExerciseComplete = async (currentPhase: Phase) => {
    // Logic chuyển bài (Flow Management)
    if (currentPhase === "exercise-1") setPhase("exercise-2");
    else if (currentPhase === "exercise-2") setPhase("exercise-3");
    else if (currentPhase === "exercise-3") setPhase("exercise-arrange");
    else if (currentPhase === "exercise-arrange") setPhase("exercise-4");
    else if (currentPhase === "exercise-4") {
      // Kết thúc phiên học
      if (sessionId) {
        try {
          const results = await apiClient.completeSession({
            sessionId: Number(sessionId),
          });
          setSessionResults(results);

          const wordsToReview = results.wordsToReview.map((w) => ({
            id: w.wordId,
            english: w.english,
            vietnamese: w.vietnamese,
            imageUrl: w.imageUrl,
            audioUrl: w.audioUrl,
            example: w.example,
          })) as VocabularyWord[];

          // 🔥 LUÔN chuyển sang review phase (dù có hay không có từ sai)
          setReviewWords(wordsToReview);
          setPhase("review");
          sessionStorage.removeItem(`active_session_${lessonId}`);
        } catch {
          // Fallback offline logic - LUÔN chuyển sang review
          const fallback = Array.from(wordProgress.values())
            .filter((p) => p.needsReview)
            .map((p) => p.word);
          setReviewWords(fallback);
          setPhase("review"); // 🔥 Luôn hiển thị review (dù fallback có 0 từ)
        }
      }
    }
  };

  const handleExit = () => {
    // 🔥 FIX: Include studentId in key to prevent session collision
    if (selectedStudent) {
      const sessionKey = `active_session_${selectedStudent.id}_${lessonId}`;
      const phaseKey = `active_phase_${selectedStudent.id}_${lessonId}`;
      sessionStorage.removeItem(sessionKey);
      sessionStorage.removeItem(phaseKey);
    }
    router.push("/kids/map");
  };

  // --- RENDER CONTENT SWITCHER ---
  const renderContent = () => {
    switch (phase) {
      case "loading":
        return <LoadingScreen />;

      case "flashcard":
        return (
          <FlashcardLearning
            words={words}
            sessionId={sessionId}
            onComplete={() => setPhase("flashcard-complete")}
            onExit={handleExit}
          />
        );

      case "flashcard-complete":
        return (
          <IntermissionScreen
            onReview={() => setPhase("flashcard")}
            onStart={handleStartExercises}
          />
        );

      case "exercise-1":
        return (
          <ChooseMeaningExercise
            words={words}
            onAnswer={(id, corr) =>
              handleExerciseAnswer(id, corr, ExerciseType.CHOOSE_MEANING)
            }
            onComplete={() => handleExerciseComplete("exercise-1")}
            onExit={handleExit}
          />
        );

      case "exercise-2":
        return (
          <ListenChooseImageExercise
            words={words}
            onAnswer={(id, corr) =>
              handleExerciseAnswer(id, corr, ExerciseType.LISTEN_CHOOSE_IMAGE)
            }
            onComplete={() => handleExerciseComplete("exercise-2")}
            onExit={handleExit}
          />
        );

      case "exercise-3":
        return (
          <LookChooseWordExercise
            words={words}
            onAnswer={(id, corr) =>
              handleExerciseAnswer(id, corr, ExerciseType.LOOK_CHOOSE_WORD)
            }
            onComplete={() => handleExerciseComplete("exercise-3")}
            onExit={handleExit}
          />
        );

      case "exercise-arrange":
        return (
          <ArrangeLettersExercise
            words={words}
            onAnswer={(id, corr) =>
              handleExerciseAnswer(id, corr, ExerciseType.ARRANGE_LETTERS)
            }
            onComplete={() => handleExerciseComplete("exercise-arrange")}
            onExit={handleExit}
          />
        );

      case "exercise-4":
        return (
          <ListenRepeatExercise
            words={words}
            studentId={selectedStudent?.id}
            sessionId={sessionId || undefined}
            onComplete={(score, wrongAnswers) => {
              // Update progress for speaking exercise
              words.forEach((word) => {
                if (word.id) {
                  const isWrong = wrongAnswers.some((w) => w.id === word.id);
                  handleExerciseAnswer(
                    word.id,
                    !isWrong,
                    ExerciseType.LISTEN_REPEAT
                  );
                }
              });
              handleExerciseComplete("exercise-4");
            }}
          />
        );

      case "review":
        return (
          <ReviewWords
            words={reviewWords}
            onComplete={() => setPhase("victory")}
            onExit={handleExit}
          />
        );

      case "smart-review":
        // 🔥 NEW: Smart review mode with backend-generated exercises
        if (!sessionId || !currentExercise) {
          // Don't redirect here - handled by useEffect above
          return (
            <div className="min-h-screen flex items-center justify-center bg-sky-400">
              <div className="text-center text-white">
                <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4" />
                <p className="text-lg font-bold">Đang chuyển hướng...</p>
              </div>
            </div>
          );
        }
        return (
          <SmartReviewExercise
            sessionId={sessionId}
            initialExercise={currentExercise}
            totalWords={reviewProgress.totalWords}
            initialIndex={reviewProgress.currentIndex}
            onComplete={() => setPhase("victory")}
            onExit={handleExit}
          />
        );

      case "victory":
        return (
          <VictoryScreen
            lessonTitle={vocabularySet?.title || "Bài học"}
            vocabularySetId={lessonId}
            studentId={selectedStudent?.id}
            sessionResults={sessionResults}
            onContinue={() => router.push("/kids/map")}
          />
        );

      default:
        return <LoadingScreen />;
    }
  };

  return (
    // 🔥 FIX: Nền mặc định là màu xanh da trời để tránh nháy màu trắng/xám
    // Thêm font-rounded global nếu cần
    <main className="min-h-screen w-full relative overflow-x-hidden bg-[#87CEEB]">
      {/* Global CSS Inject */}
      <style jsx global>{`
        @import url("https://fonts.googleapis.com/css2?family=Quicksand:wght@500;700;900&display=swap");
        .font-rounded {
          font-family: "Quicksand", sans-serif;
        }
      `}</style>

      {/* Global Transition Manager */}
      <AnimatePresence mode="wait">
        <motion.div
          key={phase} // Khi phase thay đổi, animation sẽ chạy
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
          className="w-full h-full"
        >
          {renderContent()}
        </motion.div>
      </AnimatePresence>
    </main>
  );
}
