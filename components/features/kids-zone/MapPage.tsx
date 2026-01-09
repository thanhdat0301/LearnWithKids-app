"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { DoorOpen, Star, Loader2, Hammer, Lock, Flag } from "lucide-react"; // Đã thêm các icon cần thiết
import { apiClient, VocabularySetWithProgress } from "@/lib/api";
import { useSelectedStudent } from "@/lib/store/student-store";
import StudentAvatar from "../kids/student-avatar";
import { LessonModal } from "./LessonModal";

// Interface cho Node bài học trên bản đồ
interface LessonNode {
  id: number;
  name: string;
  emoji: string;
  status: "completed" | "available" | "locked";
  position: { x: number; y: number };
  stars: number;
  totalStars: number;
  wordCount: number;

  // 🔥 Dữ liệu SRS (Quan trọng)
  wordsDueCount: number;
  needsReview: boolean;
  hasStarted: boolean;
}

// Vị trí các hòn đảo trên bản đồ (zigzag)
const lessonPositions = [
  { x: 15, y: 70 },
  { x: 30, y: 50 },
  { x: 50, y: 40 },
  { x: 70, y: 30 },
  { x: 85, y: 50 },
  { x: 75, y: 65 },
  { x: 55, y: 75 },
  { x: 35, y: 80 },
];

export function MapPage() {
  const router = useRouter();

  // State quản lý dữ liệu và UI
  const [lessons, setLessons] = useState<LessonNode[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // State cho Modal chọn bài học
  const [selectedLesson, setSelectedLesson] = useState<LessonNode | null>(null);
  const [showLessonModal, setShowLessonModal] = useState(false);

  const selectedStudent = useSelectedStudent();
  const selectedStudentIdRef = useRef<number | null>(null);
  const isInitializedRef = useRef(false);

  // --- LOGIC 1: TẢI DỮ LIỆU & XỬ LÝ MAP ---
  useEffect(() => {
    const loadLessons = async () => {
      // Check chọn học sinh
      if (!selectedStudent) {
        if (isInitializedRef.current) {
          setError("Chưa chọn bé rồi! Ba mẹ vui lòng chọn một bé trước nhé.");
        }
        selectedStudentIdRef.current = null;
        setIsLoading(false);
        setLessons([]);
        isInitializedRef.current = true;
        return;
      }

      // Tránh load lại nếu ID không đổi
      if (selectedStudentIdRef.current === selectedStudent.id) return;
      selectedStudentIdRef.current = selectedStudent.id;
      isInitializedRef.current = true;

      try {
        setIsLoading(true);
        setError(null);
        setLessons([]);

        // Gọi API lấy danh sách bài học kèm tiến độ SRS
        const vocabularySets = (await apiClient.getAssignedSetsWithProgress(
          selectedStudent.id
        )) as VocabularySetWithProgress[];

        if (vocabularySets.length === 0) {
          setLessons([]);
          setIsLoading(false);
          return;
        }

        // 1. Loại bỏ trùng lặp
        const uniqueVocabSets = vocabularySets.reduce((acc, current) => {
          const existingIndex = acc.findIndex((item) => item.id === current.id);
          if (existingIndex === -1) {
            acc.push(current);
          } else if (current.is_unlocked && !acc[existingIndex].is_unlocked) {
            acc[existingIndex] = current;
          }
          return acc;
        }, [] as VocabularySetWithProgress[]);

        // 2. Sắp xếp theo ngày tạo
        const sortedVocabSets = [...uniqueVocabSets].sort((a, b) => {
          const dateA = new Date(a.createdAt).getTime();
          const dateB = new Date(b.createdAt).getTime();
          return dateA !== dateB ? dateA - dateB : a.id - b.id;
        });

        // 3. Logic mở khóa tuần tự (Bài trước >= 50 điểm mới mở bài sau)
        const lessonsWithSequentialUnlock = sortedVocabSets.map(
          (set, index) => {
            let isActuallyUnlocked = index === 0; // Bài đầu luôn mở
            if (index > 0) {
              const prevLesson = sortedVocabSets[index - 1];
              const prevCompleted =
                prevLesson.highScore && prevLesson.highScore >= 50;
              isActuallyUnlocked = prevCompleted
                ? set.is_unlocked === true
                : false;
            }
            return { ...set, is_unlocked: isActuallyUnlocked };
          }
        );

        // 4. Map dữ liệu sang Node hiển thị
        const transformedLessons: LessonNode[] =
          lessonsWithSequentialUnlock.map((set, index) => {
            let status: "completed" | "available" | "locked";
            const highScore = set.highScore || 0;
            const hasPassed = highScore >= 50;
            const hasStarted = set.highScore !== null || set.needsReview;

            // Xác định trạng thái cơ bản
            if (!set.is_unlocked && index !== 0) {
              status = "locked";
            } else if (hasPassed) {
              status = "completed";
            } else {
              status = "available";
            }

            // Tính sao dựa trên điểm số
            const calculateStars = (score: number | null): number => {
              if (!score || score < 70) return 0;
              if (score >= 90) return 3;
              if (score >= 80) return 2;
              return 1;
            };

            return {
              id: set.id,
              name: set.title,
              emoji: set.icon,
              status,
              position:
                lessonPositions[index % lessonPositions.length] ||
                lessonPositions[0],
              stars: calculateStars(set.highScore),
              totalStars: 3,
              wordCount: set._count?.words || 0,

              // 🔥 Gán dữ liệu SRS vào Node (Để UI hiển thị búa/đỏ)
              wordsDueCount: set.wordsDueCount || 0,
              needsReview: set.needsReview || false,
              hasStarted: hasStarted, // Đã học chưa
            };
          });

        setLessons(transformedLessons);
      } catch (err) {
        console.error(err);
        setError("Không thể tải bài học. Ba mẹ thử lại sau nhé! 🛠️");
      } finally {
        setIsLoading(false);
      }
    };

    loadLessons();
  }, [selectedStudent]);

  // --- LOGIC 2: XỬ LÝ TƯƠNG TÁC (REFACTORED) ---

  const handleLessonClick = (lesson: LessonNode) => {
    // Case 0: Bị khóa → Báo lỗi
    if (lesson.status === "locked") {
      alert(
        "🔒 Bài học này đang khóa! Bé hãy hoàn thành các bài trước với ít nhất 70 điểm để mở cửa hòn đảo này nhé! ✨"
      );
      return;
    }

    const hasPassed = lesson.status === "completed"; // >= 50 điểm

    // Case 1 & 2: Chưa hoàn thành (chưa học hoặc đã học nhưng < 50 điểm)
    // → Chuyển thẳng đến lesson page để học
    if (!hasPassed) {
      router.push(`/kids/lesson/${lesson.id}`);
      return;
    }

    // Case 3 & 4: Đã hoàn thành (>= 50 điểm)
    // → Hiển thị Modal để chọn chế độ (Học lại hoặc Ôn tập)
    setSelectedLesson(lesson);
    setShowLessonModal(true);
  };

  const handleStartLesson = (mode: "normal" | "review") => {
    if (!selectedLesson) return;

    // Đóng modal trước
    setShowLessonModal(false);

    // Điều hướng dựa trên chế độ
    if (mode === "review") {
      // Chế độ ôn tập SRS → SmartReviewExercise
      router.push(`/kids/lesson/${selectedLesson.id}?mode=review`);
    } else {
      // Chế độ học lại → Lesson page (page.tsx)
      router.push(`/kids/lesson/${selectedLesson.id}`);
    }
  };

  const handleExitClick = () => {
    router.push("/select-profile");
  };

  // --- LOGIC 3: RENDER UI ---

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-400 via-blue-300 to-cyan-200 overflow-hidden relative font-kids">
      {/* 🌊 Animated Ocean Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Water waves */}
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-blue-500/20 to-transparent animate-pulse" />

        {/* Floating clouds - Multiple layers */}
        <div className="absolute top-[5%] left-[10%] text-6xl animate-float opacity-90">
          ☁️
        </div>
        <div
          className="absolute top-[15%] right-[15%] text-5xl animate-float-delayed opacity-80"
          style={{ animationDelay: "1s" }}
        >
          ☁️
        </div>
        <div
          className="absolute top-[8%] left-[60%] text-4xl animate-float opacity-70"
          style={{ animationDelay: "2s" }}
        >
          ☁️
        </div>
        <div
          className="absolute top-[25%] right-[40%] text-5xl animate-float-slow opacity-60"
          style={{ animationDelay: "3s" }}
        >
          ☁️
        </div>
        <div
          className="absolute top-[35%] left-[20%] text-4xl animate-float opacity-50"
          style={{ animationDelay: "4s" }}
        >
          ☁️
        </div>

        {/* Flying birds */}
        <div className="absolute top-[12%] left-[30%] text-2xl animate-fly opacity-70">
          🐦
        </div>
        <div
          className="absolute top-[20%] right-[25%] text-2xl animate-fly-delayed opacity-60"
          style={{ animationDelay: "2s" }}
        >
          🐦
        </div>

        {/* Ocean decorations */}
        <div className="absolute bottom-[15%] left-[8%] text-4xl animate-bob">
          🌴
        </div>
        <div
          className="absolute bottom-[10%] right-[12%] text-4xl animate-bob-delayed"
          style={{ animationDelay: "1s" }}
        >
          🌴
        </div>
        <div className="absolute bottom-[20%] left-[45%] text-3xl animate-spin-slow opacity-80">
          ⭐
        </div>

        {/* Floating particles/bubbles */}
        {[...Array(8)].map((_, i) => {
          // Use index-based deterministic values to avoid hydration mismatch
          const positions = [15, 35, 55, 75, 25, 65, 45, 85];
          const bottomValues = [10, 25, 15, 30, 20, 35, 12, 28];
          const delays = [0, 1, 2, 3, 1.5, 2.5, 0.5, 3.5];
          const durations = [4, 5, 6, 5.5, 4.5, 6.5, 5, 4.8];

          return (
            <div
              key={`particle-${i}`}
              className="absolute w-2 h-2 bg-white/30 rounded-full animate-float-bubble"
              style={{
                left: `${positions[i]}%`,
                bottom: `${bottomValues[i]}%`,
                animationDelay: `${delays[i]}s`,
                animationDuration: `${durations[i]}s`,
              }}
            />
          );
        })}

        {/* Sun rays */}
        <div className="absolute top-4 right-8 text-7xl animate-pulse-slow">
          ☀️
        </div>
        <div className="absolute top-8 right-12 w-32 h-32 bg-yellow-200/20 rounded-full blur-2xl animate-pulse" />
      </div>

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between p-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-white rounded-full border-3 border-yellow-400 flex items-center justify-center text-2xl shadow-lg">
            <StudentAvatar
              src={selectedStudent?.avatar}
              alt="Avatar"
              className="text-6xl"
            />
          </div>
          <div>
            <p className="text-lg font-bold text-gray-900">
              {selectedStudent?.nickname || "Đang tải..."}
            </p>
            <div className="flex items-center gap-2">
              <div className="w-24 h-2.5 bg-white rounded-full overflow-hidden border-2 border-yellow-400">
                <div
                  className="h-full bg-gradient-to-r from-yellow-400 to-orange-400"
                  style={{
                    width: `${
                      selectedStudent
                        ? (selectedStudent.xp /
                            ((selectedStudent.level + 1) * 100)) *
                          100
                        : 0
                    }%`,
                  }}
                ></div>
              </div>
              <span className="text-sm font-bold text-yellow-700">
                Cấp {selectedStudent?.level || 0}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-full border-3 border-yellow-400 shadow-lg">
            <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
            <span className="text-lg font-bold text-gray-900">25</span>
          </div>
          <button
            onClick={handleExitClick}
            className="w-11 h-11 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center shadow-lg transition transform hover:scale-110"
          >
            <DoorOpen className="w-5 h-5 text-white" />
          </button>
        </div>
      </header>

      {/* Loading State */}
      {(isLoading || !selectedStudent) && (
        <div className="flex items-center justify-center h-[calc(100vh-100px)]">
          <div className="text-center">
            <Loader2 className="w-12 h-12 text-yellow-500 animate-spin mx-auto mb-3" />
            <p className="text-lg font-bold text-gray-800 italic">
              Đang tải bài học thú vị... 🎮
            </p>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !error && selectedStudent && lessons.length === 0 && (
        <div className="flex items-center justify-center h-[calc(100vh-100px)]">
          <div className="bg-white rounded-[2rem] p-8 max-w-md mx-4 shadow-2xl text-center border-4 border-yellow-300">
            <div className="text-6xl mb-4">📚</div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">
              Chưa có bài học nào!
            </h3>
            <p className="text-gray-600 mb-6 font-medium">
              Ba mẹ hãy giao thêm các bài học mới cho bé trong phần quản lý nhé!
              🎓
            </p>
            <button
              onClick={() => router.push("/select-profile")}
              className="px-6 py-3 bg-purple-500 hover:bg-purple-600 text-white font-bold rounded-xl transition shadow-lg"
            >
              Quay lại 🏠
            </button>
          </div>
        </div>
      )}

      {/* MAIN MAP AREA */}
      {!isLoading && !error && lessons.length > 0 && (
        <div className="relative h-[calc(100vh-120px)] overflow-hidden">
          {/* 🌈 Animated Path - Multi-layer với glow effect */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            style={{ zIndex: 1 }}
          >
            <defs>
              {/* Gradient cho path */}
              <linearGradient
                id="pathGradient"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#FCD34D" stopOpacity="1" />
                <stop offset="50%" stopColor="#F59E0B" stopOpacity="1" />
                <stop offset="100%" stopColor="#FCD34D" stopOpacity="1" />
              </linearGradient>

              {/* Glow filter */}
              <filter id="glow">
                <feGaussianBlur stdDeviation="2" result="coloredBlur" />
                <feMerge>
                  <feMergeNode in="coloredBlur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Shadow path */}
            <path
              d={`M ${lessons[0].position.x} ${lessons[0].position.y} ${lessons
                .slice(1)
                .map((l) => `L ${l.position.x} ${l.position.y}`)
                .join(" ")}`}
              stroke="rgba(0,0,0,0.1)"
              strokeWidth="1.2"
              fill="none"
              strokeLinecap="round"
              transform="translate(0.3, 0.3)"
            />

            {/* Main path with gradient */}
            <path
              d={`M ${lessons[0].position.x} ${lessons[0].position.y} ${lessons
                .slice(1)
                .map((l) => `L ${l.position.x} ${l.position.y}`)
                .join(" ")}`}
              stroke="url(#pathGradient)"
              strokeWidth="1"
              fill="none"
              strokeDasharray="4,2"
              strokeLinecap="round"
              filter="url(#glow)"
              className="animate-dash"
            />

            {/* Glow path overlay */}
            <path
              d={`M ${lessons[0].position.x} ${lessons[0].position.y} ${lessons
                .slice(1)
                .map((l) => `L ${l.position.x} ${l.position.y}`)
                .join(" ")}`}
              stroke="#FCD34D"
              strokeWidth="0.5"
              fill="none"
              strokeDasharray="2,4"
              strokeLinecap="round"
              opacity="0.6"
              className="animate-dash-reverse"
            />
          </svg>

          {/* 🏝️ Render từng Node bài học - Enhanced với 3D effect */}
          {lessons.map((lesson, index) => {
            const isLocked = lesson.status === "locked";
            const hasPassed = lesson.status === "completed"; // Đã đạt >= 50 điểm
            const isCracked = hasPassed && lesson.needsReview && !isLocked;

            // isCompleted = Đã pass và KHÔNG cần ôn (màu xanh, có cờ)
            const isCompleted = hasPassed && !isCracked;

            return (
              <button
                key={lesson.id}
                onClick={() => handleLessonClick(lesson)}
                disabled={isLocked}
                className={`absolute transform -translate-x-1/2 -translate-y-1/2 transition-all duration-500 outline-none group
                  ${
                    isLocked
                      ? "opacity-50 cursor-not-allowed"
                      : "hover:scale-125 active:scale-95 cursor-pointer"
                  }
                  ${isCracked ? "animate-wiggle-intense" : ""}
                `}
                style={{
                  left: `${lesson.position.x}%`,
                  top: `${lesson.position.y}%`,
                  zIndex: 10,
                  animationDelay: `${index * 0.1}s`,
                }}
              >
                <div className="relative">
                  {/* 🌟 Outer Glow Ring - Animated */}
                  {!isLocked && (
                    <div
                      className={`absolute inset-0 w-32 h-32 -translate-x-4 -translate-y-4 rounded-full blur-xl transition-all duration-500
                        ${
                          isCracked
                            ? "bg-red-400/40 animate-pulse-glow"
                            : isCompleted
                            ? "bg-green-400/30 animate-spin-slow"
                            : "bg-yellow-300/20 group-hover:bg-yellow-400/40"
                        }
                      `}
                    />
                  )}

                  {/* 💎 Island Base - 3D Shadow Effect */}
                  <div
                    className={`absolute inset-0 w-28 h-28 -translate-x-2 -translate-y-2 rounded-full blur-sm transition-all duration-300
                      ${
                        isCracked
                          ? "bg-red-900/30"
                          : isCompleted
                          ? "bg-green-900/20"
                          : "bg-yellow-900/20"
                      }
                      ${!isLocked && "group-hover:blur-md"}
                    `}
                  />

                  {/* 🏝️ Main Island Node */}
                  <div
                    className={`relative w-24 h-24 rounded-full border-4 flex items-center justify-center text-5xl shadow-2xl transition-all duration-500 overflow-hidden
                      ${
                        isLocked
                          ? "bg-gradient-to-br from-gray-200 to-gray-400 border-gray-500"
                          : isCracked
                          ? "bg-gradient-to-br from-red-100 via-red-200 to-orange-200 border-red-600 shadow-red-500/50 animate-border-pulse"
                          : isCompleted
                          ? "bg-gradient-to-br from-green-100 via-emerald-200 to-teal-200 border-green-500 shadow-green-400/40"
                          : "bg-gradient-to-br from-white via-yellow-50 to-amber-100 border-yellow-500 shadow-yellow-400/40"
                      }
                      ${
                        !isLocked &&
                        "group-hover:shadow-2xl group-hover:border-8 group-hover:-translate-y-1"
                      }
                    `}
                  >
                    {/* Inner glow effect */}
                    {!isLocked && (
                      <div
                        className={`absolute inset-0 rounded-full transition-opacity duration-300 opacity-0 group-hover:opacity-100
                          ${
                            isCracked
                              ? "bg-gradient-to-t from-red-300/30 to-transparent"
                              : "bg-gradient-to-t from-yellow-300/30 to-transparent"
                          }
                        `}
                      />
                    )}

                    {/* Emoji with hover scale */}
                    <span
                      className={`relative z-10 transition-transform duration-300 ${
                        !isLocked && "group-hover:scale-110"
                      }`}
                    >
                      {lesson.emoji}
                    </span>

                    {/* 🔥 Crack Effect Overlay (SVG) */}
                    {isCracked && (
                      <svg
                        className="absolute inset-0 w-full h-full pointer-events-none opacity-40"
                        viewBox="0 0 100 100"
                      >
                        <path
                          d="M 50 0 Q 55 25, 50 50 T 45 100"
                          stroke="rgba(139, 0, 0, 0.6)"
                          strokeWidth="2"
                          fill="none"
                        />
                        <path
                          d="M 0 40 Q 30 45, 50 50 T 100 55"
                          stroke="rgba(139, 0, 0, 0.5)"
                          strokeWidth="1.5"
                          fill="none"
                        />
                        <path
                          d="M 30 0 Q 35 30, 40 60"
                          stroke="rgba(139, 0, 0, 0.4)"
                          strokeWidth="1"
                          fill="none"
                        />
                      </svg>
                    )}

                    {/* Sparkle particles for completed lessons */}
                    {isCompleted && (
                      <>
                        {[...Array(6)].map((_, i) => {
                          // Use index-based deterministic values to avoid hydration mismatch
                          const topPositions = [25, 40, 55, 70, 35, 60];
                          const leftPositions = [30, 50, 25, 65, 45, 75];
                          const durations = [1.8, 2.0, 1.6, 2.2, 1.9, 2.1];

                          return (
                            <div
                              key={`sparkle-${i}`}
                              className="absolute w-1 h-1 bg-yellow-400 rounded-full animate-sparkle"
                              style={{
                                top: `${topPositions[i]}%`,
                                left: `${leftPositions[i]}%`,
                                animationDelay: `${i * 0.3}s`,
                                animationDuration: `${durations[i]}s`,
                              }}
                            />
                          );
                        })}
                      </>
                    )}
                  </div>

                  {/* 🔥 SRS BADGES - Enhanced */}
                  {isCracked && (
                    <>
                      {/* Hammer Icon với animation */}
                      <div className="absolute -top-4 -right-4 bg-gradient-to-br from-red-600 to-red-700 text-white p-2 rounded-full border-3 border-white shadow-2xl z-20 animate-bounce-intense">
                        <Hammer
                          size={20}
                          fill="currentColor"
                          className="drop-shadow-lg"
                        />
                      </div>

                      {/* Word Count Badge */}
                      <div className="absolute top-0 -left-6 bg-gradient-to-r from-orange-500 to-red-500 text-white text-xs font-black px-2.5 py-1 rounded-full border-2 border-white shadow-lg z-20 animate-pulse">
                        {lesson.wordsDueCount} từ
                      </div>

                      {/* Warning pulse ring */}
                      <div className="absolute inset-0 w-24 h-24 rounded-full border-4 border-red-500/30 animate-ping" />
                    </>
                  )}

                  {/* 🔒 Lock Icon - Enhanced */}
                  {isLocked && (
                    <div className="absolute -top-3 -right-3 bg-gradient-to-br from-gray-600 to-gray-800 p-2 rounded-full border-2 border-white shadow-xl z-20">
                      <Lock className="w-6 h-6 text-white" />
                    </div>
                  )}

                  {/* 🚩 Completed Flag - Enhanced */}
                  {isCompleted && (
                    <>
                      <div className="absolute -top-3 -right-3 bg-gradient-to-br from-green-500 to-emerald-600 p-2 rounded-full border-3 border-white shadow-xl z-20 animate-bounce-slow">
                        <Flag className="w-6 h-6 text-white fill-white" />
                      </div>
                      {/* Success glow */}
                      <div className="absolute -inset-2 rounded-full bg-green-400/20 blur-lg animate-pulse-slow" />
                    </>
                  )}

                  {/* ⭐ Stars - Enhanced với animation */}
                  {!isLocked && (
                    <div className="absolute -bottom-3 left-1/2 transform -translate-x-1/2 flex gap-1 bg-gradient-to-r from-white via-yellow-50 to-white px-3 py-1.5 rounded-full shadow-xl border-2 border-yellow-300 backdrop-blur-sm">
                      {Array.from({ length: 3 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-5 h-5 transition-all duration-300 ${
                            i < lesson.stars
                              ? "text-yellow-400 fill-yellow-400 drop-shadow-lg animate-twinkle"
                              : "text-gray-300 fill-gray-200"
                          }`}
                          style={{ animationDelay: `${i * 0.2}s` }}
                        />
                      ))}
                    </div>
                  )}

                  {/* 🏷️ Label - Enhanced */}
                  <div className="absolute top-full mt-6 left-1/2 transform -translate-x-1/2 flex flex-col items-center gap-1 transition-transform duration-300 group-hover:-translate-y-1">
                    <span
                      className={`px-4 py-1.5 rounded-full text-sm font-black shadow-xl border-3 whitespace-nowrap backdrop-blur-sm transition-all duration-300
                        ${
                          isCracked
                            ? "bg-gradient-to-r from-red-500 to-orange-500 text-white border-red-700 shadow-red-500/50"
                            : isCompleted
                            ? "bg-gradient-to-r from-green-400 to-emerald-500 text-white border-green-600 shadow-green-400/50"
                            : isLocked
                            ? "bg-gradient-to-r from-gray-300 to-gray-400 text-gray-700 border-gray-500"
                            : "bg-gradient-to-r from-white to-yellow-50 text-gray-900 border-yellow-400 shadow-yellow-400/30"
                        }
                        ${
                          !isLocked &&
                          "group-hover:shadow-2xl group-hover:scale-110"
                        }
                    `}
                    >
                      {lesson.name}
                    </span>
                  </div>

                  {/* 💫 Hover Effect - Magic Circle */}
                  {!isLocked && (
                    <div className="absolute inset-0 w-24 h-24 rounded-full border-2 border-dashed border-yellow-400/0 group-hover:border-yellow-400/60 transition-all duration-500 group-hover:scale-150 group-hover:rotate-180" />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Modal Chọn bài học (Tích hợp SRS) */}
      {selectedLesson && (
        <LessonModal
          isOpen={showLessonModal}
          onClose={() => setShowLessonModal(false)}
          lesson={selectedLesson}
          studentId={selectedStudent?.id || 0}
          onStartLesson={handleStartLesson}
        />
      )}
    </div>
  );
}
