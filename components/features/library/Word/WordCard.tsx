import { useState, useRef, useEffect } from "react";
import { Edit3, Trash2, Volume2, Mic, Upload, StopCircle } from "lucide-react";
import { DraftWord } from "@/lib/api";

interface WordCardProps {
  word: DraftWord;
  onEdit: (word: DraftWord) => void;
  onDelete: (wordId: string) => void;
  onImageUpload?: (wordId: string, file: File) => void;
}

export function WordCard({ word, onEdit, onDelete }: WordCardProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Hàm xử lý phát âm thanh
  const handlePlayAudio = () => {
    if (!word.audioUrl) return;

    // Nếu đang chạy thì dừng
    if (isPlaying && audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsPlaying(false);
      return;
    }

    // Tạo đối tượng Audio mới nếu chưa có hoặc URL thay đổi
    if (!audioRef.current || audioRef.current.src !== word.audioUrl) {
      audioRef.current = new Audio(word.audioUrl);

      // Sự kiện khi audio chạy xong
      audioRef.current.onended = () => setIsPlaying(false);

      // Sự kiện khi audio bị lỗi (VD: link hỏng)
      audioRef.current.onerror = () => {
        setIsPlaying(false);
        alert("Không thể phát âm thanh này.");
      };
    }

    // Bắt đầu phát
    audioRef.current.play();
    setIsPlaying(true);
  };

  // Cleanup khi component unmount (dừng âm thanh nếu đang phát)
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  return (
    <div className="group relative bg-white border border-slate-100 rounded-2xl p-4 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all duration-300">
      <div className="flex gap-5">
        {/* LEFT: Image Section */}
        <div className="relative w-28 h-28 md:w-32 md:h-32 shrink-0 rounded-xl overflow-hidden bg-slate-50 border border-slate-100">
          {word.imageBase64 || word.imageUrl ? (
            <img
              src={word.imageBase64 || word.imageUrl}
              alt={word.english}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-300 italic text-xs">
              No image
            </div>
          )}

          {/* Badge nguồn ảnh */}
          <div className="absolute top-2 right-2">
            {word.imageSource === "ai" ? (
              <div
                className="p-1 bg-white/90 backdrop-blur-sm rounded-lg shadow-sm"
                title="Ảnh AI"
              ></div>
            ) : word.imageSource === "upload" ? (
              <div
                className="p-1 bg-white/90 backdrop-blur-sm rounded-lg shadow-sm"
                title="Ảnh tải lên"
              >
                <Upload className="w-3 h-3 text-blue-600" />
              </div>
            ) : null}
          </div>
        </div>

        {/* RIGHT: Content Section */}
        <div className="flex-1 min-w-0 flex flex-col justify-center">
          {/* Header: English + Audio */}
          <div className="flex items-center gap-3 mb-1">
            <h4 className="text-xl font-black text-slate-800 tracking-tight truncate">
              {word.english}
            </h4>

            {/* --- AUDIO BUTTON --- */}
            {word.audioUrl && (
              <button
                onClick={handlePlayAudio}
                className={`
                  flex items-center justify-center w-8 h-8 rounded-full transition-all
                  ${
                    isPlaying
                      ? "bg-indigo-100 text-indigo-600 ring-2 ring-indigo-500 ring-offset-1"
                      : "bg-slate-100 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600"
                  }
                `}
                title="Nghe phát âm"
              >
                {isPlaying ? (
                  <StopCircle className="w-4 h-4 fill-current" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
              </button>
            )}

            {/* Visualizer Animation khi đang phát */}
            {isPlaying && (
              <div className="flex gap-0.5 items-end h-4 pb-1">
                <div className="w-1 bg-indigo-400 animate-[bounce_1s_infinite] h-2 rounded-full"></div>
                <div className="w-1 bg-indigo-400 animate-[bounce_1.2s_infinite] h-3 rounded-full"></div>
                <div className="w-1 bg-indigo-400 animate-[bounce_0.8s_infinite] h-1.5 rounded-full"></div>
              </div>
            )}
          </div>

          {/* Vietnamese */}
          <p className="text-base font-bold text-indigo-600 truncate mb-2">
            {word.vietnamese}
          </p>

          {/* Example */}
          {word.example && (
            <p className="text-xs text-slate-500 italic font-medium line-clamp-2 bg-slate-50 p-2 rounded-lg border border-slate-100">
              &quot;{word.example}&quot;
            </p>
          )}

          {/* Badge Audio Source */}
          <div className="mt-auto pt-2 flex items-center gap-2">
            {word.audioSource && (
              <span
                className={`
                flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border
                ${
                  word.audioSource === "tts"
                    ? "bg-purple-50 text-purple-600 border-purple-100"
                    : "bg-emerald-50 text-emerald-600 border-emerald-100"
                }
              `}
              >
                {word.audioSource !== "tts" && <Mic className="w-2.5 h-2.5" />}
                {word.audioSource === "tts" ? "AI Voice" : "Ghi âm"}
              </span>
            )}
          </div>
        </div>

        {/* Action Buttons (Floating or Fixed) */}
        <div className="flex flex-col gap-2 justify-start">
          <button
            onClick={() => onEdit(word)}
            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
            title="Chỉnh sửa"
          >
            <Edit3 className="w-5 h-5" />
          </button>
          <button
            onClick={() => onDelete(word.id)}
            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
            title="Xóa"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
