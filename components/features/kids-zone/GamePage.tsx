"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Volume2, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Word {
  id: string;
  word: string;
  image: string;
  audio: string;
}

interface QuizOption {
  id: string;
  image: string;
  word: string;
}

// Dữ liệu bài học mẫu
const lessonWords: Record<string, Word[]> = {
  "1": [
    { id: "1", word: "CAT", image: "🐱", audio: "cat" },
    { id: "2", word: "DOG", image: "🐶", audio: "dog" },
    { id: "3", word: "LION", image: "🦁", audio: "lion" },
    { id: "4", word: "ELEPHANT", image: "🐘", audio: "elephant" },
    { id: "5", word: "MONKEY", image: "🐵", audio: "monkey" },
  ],
  "3": [
    { id: "1", word: "APPLE", image: "🍎", audio: "apple" },
    { id: "2", word: "BANANA", image: "🍌", audio: "banana" },
    { id: "3", word: "ORANGE", image: "🍊", audio: "orange" },
    { id: "4", word: "GRAPE", image: "🍇", audio: "grape" },
  ],
};

interface GamePageProps {
  lessonId: string;
}

export function GamePage({ lessonId }: GamePageProps) {
  const router = useRouter();

  const [mode, setMode] = useState<"flashcard" | "quiz">("flashcard");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [score, setScore] = useState(0);
  const [showFeedback, setShowFeedback] = useState<"correct" | "wrong" | null>(
    null
  );
  const [quizOptions, setQuizOptions] = useState<QuizOption[]>([]);

  const words = lessonWords[lessonId] || lessonWords["1"];
  const totalQuestions = words.length;
  const progress = ((currentIndex + 1) / totalQuestions) * 100;

  // Tạo các lựa chọn cho phần trắc nghiệm
  const generateQuizOptions = () => {
    const currentWord = words[currentIndex];
    const otherWords = words.filter((w) => w.id !== currentWord.id);
    const shuffled = otherWords.sort(() => Math.random() - 0.5).slice(0, 3);
    const options = [...shuffled, currentWord].sort(() => Math.random() - 0.5);
    setQuizOptions(options);
  };

  useEffect(() => {
    if (mode === "quiz") {
      generateQuizOptions();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIndex, mode]);

  const playAudio = (text: string, lang = "en-US") => {
    if ("speechSynthesis" in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      utterance.rate = 0.8;
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleFlashcardClick = () => {
    if (!showAnswer) {
      setShowAnswer(true);
      playAudio(words[currentIndex].word);
    } else {
      if (currentIndex < words.length - 1) {
        setCurrentIndex(currentIndex + 1);
        setShowAnswer(false);
      } else {
        // Chuyển sang chế độ thử thách sau khi xem xong Flashcard
        setMode("quiz");
        setCurrentIndex(0);
      }
    }
  };

  const handleQuizAnswer = (selectedId: string) => {
    const correct = selectedId === words[currentIndex].id;
    setShowFeedback(correct ? "correct" : "wrong");

    if (correct) {
      setScore(score + 1);
      playAudio("Tuyệt vời!");
    } else {
      playAudio("Thử lại nhé!");
    }

    setTimeout(() => {
      setShowFeedback(null);
      if (currentIndex < words.length - 1) {
        setCurrentIndex(currentIndex + 1);
      } else {
        // Chuyển đến màn hình chiến thắng
        router.push(
          `/kids/victory?score=${
            score + (correct ? 1 : 0)
          }&total=${totalQuestions}`
        );
      }
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-400 via-purple-400 to-pink-400 flex flex-col font-kids overflow-hidden">
      {/* Thanh tiến độ */}
      <div className="w-full h-4 bg-white bg-opacity-30 relative">
        <motion.div
          className="h-full bg-gradient-to-r from-yellow-400 to-green-400"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.5 }}
        />
        <div className="absolute top-0 left-0 w-full h-full flex justify-around items-center px-4">
          {Array.from({ length: totalQuestions }).map((_, i) => (
            <div
              key={i}
              className={`w-3 h-3 rounded-full ${
                i < currentIndex
                  ? "bg-yellow-400"
                  : i === currentIndex
                  ? "bg-white animate-pulse shadow-[0_0_10px_white]"
                  : "bg-gray-300"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Nút thoát */}
      <button
        onClick={() => router.push("/kids/map")}
        className="absolute top-6 right-6 w-12 h-12 bg-white bg-opacity-80 hover:bg-opacity-100 rounded-full flex items-center justify-center shadow-lg z-50 transition active:scale-90"
      >
        <X className="w-6 h-6 text-gray-700" />
      </button>

      {/* Nội dung chính */}
      <div className="flex-1 flex flex-col items-center justify-center p-8">
        <div className="mb-8">
          <h2 className="text-3xl font-black text-white drop-shadow-md uppercase tracking-widest text-center">
            {mode === "flashcard" ? "Khám phá từ mới" : "Thử thách vui nhộn"}
          </h2>
        </div>

        {mode === "flashcard" && (
          <FlashcardMode
            word={words[currentIndex]}
            showAnswer={showAnswer}
            onCardClick={handleFlashcardClick}
            onPlayAudio={() => playAudio(words[currentIndex].word)}
          />
        )}

        {mode === "quiz" && (
          <QuizMode
            word={words[currentIndex]}
            options={quizOptions}
            onAnswer={handleQuizAnswer}
            feedback={showFeedback}
            onPlayAudio={() =>
              playAudio(`Where is the ${words[currentIndex].word}?`)
            }
          />
        )}
      </div>
    </div>
  );
}

// Thành phần Flashcard
function FlashcardMode({
  word,
  showAnswer,
  onCardClick,
  onPlayAudio,
}: {
  word: Word;
  showAnswer: boolean;
  onCardClick: () => void;
  onPlayAudio: () => void;
}) {
  return (
    <div className="relative">
      <motion.div
        className="w-80 h-96 md:w-96 md:h-[450px] cursor-pointer"
        onClick={onCardClick}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        <AnimatePresence mode="wait">
          {!showAnswer ? (
            <motion.div
              key="front"
              initial={{ rotateY: 0 }}
              exit={{ rotateY: 90 }}
              className="w-full h-full bg-white rounded-[3rem] shadow-2xl flex items-center justify-center border-[12px] border-yellow-300 relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-b from-white to-gray-50 opacity-50" />
              <span className="text-[10rem] relative z-10">{word.image}</span>
            </motion.div>
          ) : (
            <motion.div
              key="back"
              initial={{ rotateY: -90 }}
              animate={{ rotateY: 0 }}
              className="w-full h-full bg-gradient-to-br from-green-400 to-blue-500 rounded-[3rem] shadow-2xl flex flex-col items-center justify-center border-[12px] border-yellow-300"
            >
              <span className="text-[8rem] mb-4">{word.image}</span>
              <span className="text-6xl font-black text-white drop-shadow-lg">
                {word.word}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <button
        onClick={(e) => {
          e.stopPropagation();
          onPlayAudio();
        }}
        className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 w-20 h-20 bg-yellow-400 hover:bg-yellow-500 rounded-full flex items-center justify-center shadow-xl transition-all active:scale-90 border-4 border-white"
      >
        <Volume2 className="w-10 h-10 text-white" />
      </button>

      <div className="mt-16 text-center animate-bounce">
        <p className="px-6 py-2 bg-white/20 backdrop-blur-md rounded-full text-xl font-bold text-white">
          {showAnswer
            ? "Chạm để tiếp tục nào! ✨"
            : "Chạm vào thẻ để xem nhé! 👆"}
        </p>
      </div>
    </div>
  );
}

// Thành phần Thử thách (Quiz)
function QuizMode({
  word,
  options,
  onAnswer,
  feedback,
  onPlayAudio,
}: {
  word: Word;
  options: QuizOption[];
  onAnswer: (id: string) => void;
  feedback: "correct" | "wrong" | null;
  onPlayAudio: () => void;
}) {
  useEffect(() => {
    // Tự động đọc câu hỏi khi sang từ mới
    const timeout = setTimeout(() => onPlayAudio(), 500);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [word]);

  return (
    <div className="max-w-4xl w-full">
      <div className="text-center mb-12">
        <button
          onClick={onPlayAudio}
          className="inline-flex items-center gap-4 px-10 py-5 bg-white rounded-[2.5rem] shadow-xl hover:shadow-2xl transition active:scale-95 border-b-8 border-gray-200"
        >
          <div className="p-3 bg-blue-100 rounded-full">
            <Volume2 className="w-8 h-8 text-blue-600" />
          </div>
          <span className="text-3xl font-black text-gray-800">
            Tìm cho bé từ:{" "}
            <span className="text-blue-600 uppercase underline decoration-4 underline-offset-8">
              {word.word}
            </span>
            ?
          </span>
        </button>
      </div>

      <div className="grid grid-cols-2 gap-8 px-4">
        {options.map((option) => {
          const isCorrect = option.id === word.id;
          const showCorrect = feedback === "correct" && isCorrect;

          return (
            <motion.button
              key={option.id}
              onClick={() => !feedback && onAnswer(option.id)}
              disabled={!!feedback}
              className={`relative aspect-square bg-white rounded-[2.5rem] shadow-xl flex items-center justify-center text-[8rem] transition-all border-b-8 border-gray-200 ${
                showCorrect
                  ? "ring-8 ring-green-400 scale-105"
                  : feedback === "wrong" && isCorrect
                  ? "ring-8 ring-green-200"
                  : "hover:scale-105 active:scale-95"
              }`}
              whileTap={{ scale: 0.95 }}
              animate={
                feedback === "wrong" && option.id !== word.id && !isCorrect
                  ? {}
                  : feedback === "wrong" && !isCorrect
                  ? { x: [-5, 5, -5, 5, 0] }
                  : {}
              }
            >
              {option.image}

              <AnimatePresence>
                {feedback && isCorrect && (
                  <motion.div
                    initial={{ scale: 0, rotate: -20 }}
                    animate={{ scale: 1, rotate: 0 }}
                    className="absolute inset-0 bg-green-400/30 rounded-[2.5rem] flex items-center justify-center border-8 border-green-400"
                  >
                    <span className="text-9xl drop-shadow-md">⭐</span>
                  </motion.div>
                )}
                {feedback === "wrong" && option.id !== word.id && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="absolute inset-0 bg-gray-200/50 rounded-[2.5rem] grayscale"
                  />
                )}
              </AnimatePresence>
            </motion.button>
          );
        })}
      </div>

      {/* Hiệu ứng pháo hoa khi bé làm đúng */}
      {feedback === "correct" && (
        <div className="fixed inset-0 pointer-events-none z-50">
          {Array.from({ length: 40 }).map((_, i) => (
            <motion.div
              key={i}
              initial={{
                x: "50vw",
                y: "100vh",
                scale: 0,
              }}
              animate={{
                x: `${Math.random() * 100}vw`,
                y: `${Math.random() * 80}vh`,
                scale: [0, 1, 1.2, 0],
                rotate: 360,
              }}
              transition={{
                duration: 2,
                delay: Math.random() * 0.3,
                ease: "easeOut",
              }}
              className="absolute text-5xl"
            >
              {
                ["🎉", "⭐", "🎊", "✨", "🌟", "🎈"][
                  Math.floor(Math.random() * 6)
                ]
              }
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
