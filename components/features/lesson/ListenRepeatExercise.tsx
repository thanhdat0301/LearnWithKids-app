"use client";

import { useState } from "react";
import { VocabularyWord, PronunciationResult, apiClient } from "@/lib/api";
import { playAudio, normalizeMediaUrl } from "@/lib/media-utils";
import AudioRecorder from "./AudioRecorder";
import PronunciationFeedback from "./PronunciationFeedback";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Music, Volume2, Star, Disc } from "lucide-react";
import clsx from "clsx";

// --- Helper: Stage Background ---
const StageBackground = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none z-0 bg-[#311B92]">
    {/* Ánh đèn sân khấu (Spotlights) */}
    <div className="absolute top-0 left-1/4 w-32 h-full bg-gradient-to-b from-purple-500/20 to-transparent transform -skew-x-12 blur-xl" />
    <div className="absolute top-0 right-1/4 w-32 h-full bg-gradient-to-b from-pink-500/20 to-transparent transform skew-x-12 blur-xl" />

    {/* Hạt bụi lấp lánh */}
    <div className="absolute inset-0 bg-[radial-gradient(white_1px,transparent_1px)] bg-[size:40px_40px] opacity-10" />
  </div>
);

interface ListenRepeatExerciseProps {
  words: VocabularyWord[];
  studentId?: number;
  sessionId?: string;
  onComplete: (score: number, wrongAnswers: VocabularyWord[]) => void;
}

export default function ListenRepeatExercise({
  words,
  studentId,
  onComplete,
}: ListenRepeatExerciseProps) {
  // --- State ---
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [wrongAnswers, setWrongAnswers] = useState<VocabularyWord[]>([]);
  const [showFeedback, setShowFeedback] = useState(false);
  const [pronunciationResult, setPronunciationResult] =
    useState<PronunciationResult | null>(null);
  const [hasAttemptedCorrectly, setHasAttemptedCorrectly] = useState(false);
  const [lastRecordedAudio, setLastRecordedAudio] = useState<Blob | null>(null);
  const [isPlayingSample, setIsPlayingSample] = useState(false); // State để animation ảnh khi nghe

  const currentWord = words[currentIndex];
  const progressPct = ((currentIndex + 1) / words.length) * 100;

  // --- Handlers ---
  const handleRecordingComplete = async (audioBlob: Blob) => {
    if (!currentWord || !studentId || !currentWord.id) return;
    setLastRecordedAudio(audioBlob);

    try {
      const audioFile = new File([audioBlob], "recording.webm", {
        type: "audio/webm",
      });

      // Giả lập call API (Thay bằng call thật của bạn)
      const result = await apiClient.checkPronunciation(
        { studentId, wordId: currentWord.id, targetWord: currentWord.english },
        audioFile
      );

      if (result.isCorrect && !hasAttemptedCorrectly) {
        setScore(score + 1);
        setHasAttemptedCorrectly(true);
      }
      setPronunciationResult(result);
      setShowFeedback(true);
    } catch (error) {
      console.error(error);
      // Fallback error
      setPronunciationResult({
        score: 0,
        targetWord: currentWord.english,
        recognizedText: "",
        isCorrect: false,
        feedback: "Máy chưa nghe rõ, bé thử lại nhé! 🎤",
        xpEarned: 0,
      });
      setShowFeedback(true);
    }
  };

  const handlePlayAudio = () => {
    if (currentWord?.audioUrl) {
      setIsPlayingSample(true);
      playAudio(normalizeMediaUrl(currentWord.audioUrl));
      // Tắt animation sau 2s (ước lượng)
      setTimeout(() => setIsPlayingSample(false), 2000);
    }
  };

  const handleContinue = () => {
    if (!hasAttemptedCorrectly) {
      setWrongAnswers([...wrongAnswers, currentWord]);
    }
    setShowFeedback(false);
    setPronunciationResult(null);

    if (currentIndex < words.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setHasAttemptedCorrectly(false);
    } else {
      const finalWrong = hasAttemptedCorrectly
        ? wrongAnswers
        : [...wrongAnswers, currentWord];
      onComplete(score, finalWrong);
    }
  };

  const handleTryAgain = () => {
    setShowFeedback(false);
    setPronunciationResult(null);
    setLastRecordedAudio(null);
  };

  // --- Render Feedback Modal (Overlay) ---
  if (showFeedback) {
    return (
      <PronunciationFeedback
        result={pronunciationResult}
        onContinue={handleContinue}
        onTryAgain={handleTryAgain}
        recordedAudio={lastRecordedAudio}
        show={showFeedback}
      />
    );
  }

  // --- Render Main Stage ---
  return (
    <div className="min-h-screen flex flex-col font-rounded overflow-hidden relative select-none bg-[#311B92]">
      <StageBackground />

      {/* --- Header --- */}
      <header className="relative z-20 px-4 py-4 pt-6 flex items-center justify-between gap-4">
        <button className="bg-white/10 hover:bg-white/20 text-white p-2 rounded-xl border border-white/20 transition-all active:scale-95">
          <ArrowLeft size={24} strokeWidth={3} />
        </button>

        {/* Music Player Progress Bar */}
        <div className="flex-1 max-w-xs h-10 bg-black/40 rounded-full p-1 border border-white/20 flex items-center px-3 gap-3">
          <Music size={16} className="text-pink-400" />
          <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-pink-500 to-purple-500"
              initial={{ width: 0 }}
              animate={{ width: `${progressPct}%` }}
              transition={{ type: "spring", stiffness: 100 }}
            />
          </div>
          <span className="text-white text-xs font-[800]">
            {currentIndex + 1}/{words.length}
          </span>
        </div>

        <div className="bg-black/40 px-3 py-1.5 rounded-xl border border-white/20 font-[900] text-lg text-yellow-400 flex items-center gap-1">
          {score} <Star size={20} fill="currentColor" />
        </div>
      </header>

      {/* --- Main Content --- */}
      <main className="flex-1 flex flex-col items-center justify-center p-4 relative z-10 w-full max-w-md mx-auto">
        {/* 1. VISUAL CUE (Album Cover) */}
        {/* Phần này hiển thị ảnh và nút nghe mẫu, nằm gọn phía trên */}
        <div className="mb-6 relative w-full flex justify-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentWord.id}
              initial={{ scale: 0.8, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.8, opacity: 0, y: -20 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              className="relative"
            >
              {/* Đĩa than quay quay phía sau (Trang trí) */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
                className="absolute -top-4 -right-4 w-24 h-24 bg-black rounded-full border-4 border-gray-800 flex items-center justify-center"
              >
                <div className="w-8 h-8 bg-red-500 rounded-full border-2 border-white" />
              </motion.div>

              {/* Khung ảnh chính */}
              <div className="relative w-40 h-40 md:w-48 md:h-48 bg-white p-2 rounded-2xl shadow-2xl transform -rotate-3 z-10 border-b-4 border-gray-300">
                {currentWord.imageUrl ? (
                  <img
                    src={normalizeMediaUrl(currentWord.imageUrl) || ""}
                    className="w-full h-full object-contain rounded-xl bg-gray-50"
                    alt="vocabulary"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gray-100 rounded-xl">
                    🖼️
                  </div>
                )}

                {/* Nút Nghe Mẫu (Nằm đè lên góc ảnh) */}
                <button
                  onClick={handlePlayAudio}
                  className={clsx(
                    "absolute -bottom-4 -right-4 w-12 h-12 rounded-full flex items-center justify-center shadow-lg border-2 border-white transition-all active:scale-90",
                    isPlayingSample
                      ? "bg-green-500 text-white animate-bounce"
                      : "bg-[#0277BD] text-white hover:bg-[#0288D1]"
                  )}
                >
                  <Volume2 size={24} />
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* 2. THE RECORDER (Chiếm không gian chính) */}
        {/* AudioRecorder đã bao gồm hiển thị text và mic to */}
        <div className="w-full">
          <AudioRecorder
            targetWord={currentWord.english}
            onRecordingComplete={handleRecordingComplete}
            disabled={false}
          />
        </div>
      </main>

      <style jsx global>{`
        @import url("https://fonts.googleapis.com/css2?family=Quicksand:wght@500;700;900&display=swap");
        .font-rounded {
          font-family: "Quicksand", sans-serif;
        }
      `}</style>
    </div>
  );
}
