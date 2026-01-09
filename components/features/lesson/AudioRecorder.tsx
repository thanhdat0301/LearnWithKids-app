"use client";

import { useState, useRef, useEffect } from "react";
import { Mic, Square, AlertCircle, Music } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";

interface AudioRecorderProps {
  targetWord: string;
  onRecordingComplete: (audioBlob: Blob) => void;
  onRecordingStart?: () => void;
  disabled?: boolean;
}

export default function AudioRecorder({
  targetWord,
  onRecordingComplete,
  onRecordingStart,
  disabled = false,
}: AudioRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const animationFrameRef = useRef<number | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);

  // --- Logic Ghi âm (Giữ nguyên) ---
  useEffect(() => {
    return () => {
      if (animationFrameRef.current)
        cancelAnimationFrame(animationFrameRef.current);
      if (mediaRecorderRef.current && isRecording)
        mediaRecorderRef.current.stop();
    };
  }, [isRecording]);

  const startRecording = async () => {
    try {
      setError(null);
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
      });

      const audioContext = new AudioContext();
      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 64; // Giảm size để tối ưu performace
      source.connect(analyser);
      analyserRef.current = analyser;

      visualizeAudio();

      const mediaRecorder = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, {
          type: "audio/webm",
        });
        onRecordingComplete(audioBlob);
        stream.getTracks().forEach((track) => track.stop());
        setAudioLevel(0);
        if (animationFrameRef.current)
          cancelAnimationFrame(animationFrameRef.current);
      };

      mediaRecorder.start();
      mediaRecorderRef.current = mediaRecorder;
      setIsRecording(true);
      onRecordingStart?.();

      setTimeout(() => {
        if (mediaRecorder.state === "recording") stopRecording();
      }, 5000);
    } catch (err) {
      console.error(err);
      setError("Không tìm thấy micro! 🎤");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current?.state === "recording") {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const visualizeAudio = () => {
    if (!analyserRef.current) return;
    const analyser = analyserRef.current;
    const dataArray = new Uint8Array(analyser.frequencyBinCount);

    const updateLevel = () => {
      analyser.getByteFrequencyData(dataArray);
      const sum = dataArray.reduce((a, b) => a + b, 0);
      const avg = sum / dataArray.length;
      setAudioLevel(Math.min(100, (avg / 128) * 100));

      if (isRecording) {
        animationFrameRef.current = requestAnimationFrame(updateLevel);
      }
    };
    updateLevel();
  };

  // --- RENDER COMPACT UI ---
  return (
    <div className="flex flex-col items-center justify-center w-full h-full font-rounded">
      {/* 1. MAIN CARD (Chứa cả chữ và mic để tiết kiệm diện tích) */}
      <div className="relative w-full max-w-sm mx-auto mt-4 mb-16">
        {/* Background Card */}
        <div className="bg-white rounded-[2.5rem] shadow-xl border-4 border-white p-8 pb-16 text-center relative z-10">
          {/* Instruction (Nhỏ gọn phía trên) */}
          <p className="text-gray-400 font-[800] uppercase text-xs tracking-widest mb-2">
            Đọc to từ này nhé
          </p>

          {/* Word Display */}
          <div className="relative inline-block">
            <h2 className="text-5xl md:text-6xl font-[900] text-[#0277BD] tracking-tight drop-shadow-sm">
              {targetWord}
            </h2>

            {/* Trang trí nốt nhạc nhỏ */}
            {isRecording && (
              <motion.div
                initial={{ opacity: 0, y: 0 }}
                animate={{ opacity: 1, y: -40, x: 20 }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="absolute -top-4 -right-6 text-pink-400"
              >
                <Music size={24} />
              </motion.div>
            )}
          </div>
        </div>

        {/* 2. THE FLOATING MIC (Nằm đè lên cạnh dưới của Card) */}
        <div className="absolute -bottom-12 left-1/2 -translate-x-1/2 z-20">
          <div className="relative group">
            {/* Vòng tròn sóng âm (Ripple) */}
            {isRecording && (
              <motion.div
                className="absolute inset-0 rounded-full border-[3px] border-red-400 opacity-60"
                animate={{ scale: 1 + audioLevel / 40, opacity: [0.6, 0] }}
                transition={{ type: "spring", stiffness: 300, damping: 10 }}
              />
            )}

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              disabled={disabled}
              onClick={isRecording ? stopRecording : startRecording}
              className={clsx(
                "relative w-24 h-24 rounded-full flex flex-col items-center justify-center shadow-[0_10px_20px_rgba(0,0,0,0.15)] border-[6px] transition-all duration-300",
                isRecording
                  ? "bg-red-500 border-red-200 shadow-red-300/50"
                  : "bg-[#FFCA28] border-[#FFF8E1]", // Vàng tươi
                disabled && "opacity-50 grayscale cursor-not-allowed"
              )}
            >
              <div className="text-white drop-shadow-md flex flex-col items-center">
                {isRecording ? (
                  <Square
                    size={32}
                    fill="currentColor"
                    className="animate-pulse"
                  />
                ) : (
                  <Mic size={40} strokeWidth={2.5} />
                )}
              </div>
            </motion.button>
          </div>
        </div>
      </div>

      {/* 3. STATUS TEXT (Nhỏ gọn bên dưới) */}
      <div className="h-12 flex items-center justify-center">
        <AnimatePresence mode="wait">
          {error ? (
            <motion.div
              key="error"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-red-50 text-red-500 px-4 py-1.5 rounded-lg border border-red-100 flex items-center gap-2 text-sm font-bold"
            >
              <AlertCircle size={16} /> {error}
            </motion.div>
          ) : isRecording ? (
            <motion.p
              key="recording"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-[#FF5252] font-[800] text-lg animate-pulse flex items-center gap-2"
            >
              <span className="w-2 h-2 bg-red-500 rounded-full" /> Đang ghi
              âm...
            </motion.p>
          ) : (
            <motion.p
              key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-gray-500 font-bold text-sm bg-white/60 px-4 py-1.5 rounded-full backdrop-blur-sm"
            >
              Bấm mic để bắt đầu
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <style jsx global>{`
        @import url("https://fonts.googleapis.com/css2?family=Quicksand:wght@500;700;900&display=swap");
        .font-rounded {
          font-family: "Quicksand", sans-serif;
        }
      `}</style>
    </div>
  );
}
