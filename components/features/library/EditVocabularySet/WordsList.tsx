import { useState, useRef } from "react"; // 1. Import thêm hook
import {
  BookOpen,
  Loader2,
  Edit3,
  Trash2,
  Plus,
  ImageIcon,
  Volume2,
} from "lucide-react";
import { ExistingWord } from "./types";

interface WordsListProps {
  existingWords: ExistingWord[];
  isLoadingWords: boolean;
  onEditWord: (word: ExistingWord) => void;
  onDeleteWord: (wordId: number) => void;
  onAddNewWord: () => void;
}

export function WordsList(props: WordsListProps) {
  const {
    existingWords,
    isLoadingWords,
    onEditWord,
    onDeleteWord,
    onAddNewWord,
  } = props;

  // --- 2. LOGIC AUDIO ---
  const [playingWordId, setPlayingWordId] = useState<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const handlePlayAudio = (word: ExistingWord) => {
    if (!word.audioUrl) return;

    // Nếu đang nghe đúng bài này thì dừng lại (Toggle)
    if (playingWordId === word.id) {
      audioRef.current?.pause();
      setPlayingWordId(null);
      return;
    }

    // Dừng bài đang phát trước đó (nếu có)
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }

    let urlToPlay = word.audioUrl;

    // Xử lý logic URL (Fallback cho TTS nếu URL chưa chuẩn)
    if (word.audioType === "TTS" && !urlToPlay.startsWith("http")) {
      // Dùng Google TTS miễn phí nếu URL chỉ là placeholder
      urlToPlay = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&q=${encodeURIComponent(
        word.english
      )}&tl=en`;
    } else if (!urlToPlay.startsWith("http")) {
      // Xử lý đường dẫn tương đối (ví dụ: /uploads/...)
      urlToPlay = `${window.location.origin}${
        urlToPlay.startsWith("/") ? "" : "/"
      }${urlToPlay}`;
    }

    const audio = new Audio(urlToPlay);
    audioRef.current = audio;
    setPlayingWordId(word.id);

    audio.play().catch((err) => {
      console.error("Audio play error:", err);
      setPlayingWordId(null);
      alert("Không thể phát âm thanh này.");
    });

    // Khi phát xong thì reset state
    audio.onended = () => setPlayingWordId(null);
    audio.onerror = () => setPlayingWordId(null);
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* --- HEADER SECTION --- */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <span className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
              <BookOpen className="w-6 h-6" />
            </span>
            Từ vựng <span className="text-slate-400 font-normal">|</span>
            <span className="text-indigo-600">{existingWords.length} từ</span>
          </h2>
          <p className="text-sm text-slate-500 mt-1 pl-1">
            Danh sách các thẻ từ vựng trong bài học này
          </p>
        </div>

        <button
          onClick={onAddNewWord}
          className="group flex items-center justify-center gap-2 px-6 py-3 bg-slate-900 text-white font-bold rounded-xl hover:bg-indigo-600 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-indigo-500/30 transition-all duration-300"
        >
          <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform" />
          Thêm từ mới
        </button>
      </div>

      {/* --- CONTENT SECTION --- */}
      <div className="min-h-[300px]">
        {isLoadingWords ? (
          <div className="flex flex-col items-center justify-center py-20 bg-white rounded-[2rem] border border-slate-100 shadow-sm">
            <Loader2 className="w-10 h-10 text-indigo-500 animate-spin mb-4" />
            <span className="text-slate-600 font-medium">
              Đang tải dữ liệu...
            </span>
          </div>
        ) : existingWords.length === 0 ? (
          // Empty State
          <div className="flex flex-col items-center justify-center py-20 bg-white rounded-[2rem] border-2 border-dashed border-slate-200 text-center">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-4 animate-bounce"></div>
            <h3 className="text-lg font-bold text-slate-700">
              Chưa có từ vựng nào
            </h3>
            <p className="text-slate-500 max-w-xs mx-auto mt-2">
              Bài học này đang trống. Hãy bắt đầu bằng việc thêm từ vựng đầu
              tiên nhé!
            </p>
            <button
              onClick={onAddNewWord}
              className="mt-6 text-indigo-600 font-bold hover:underline"
            >
              + Thêm ngay
            </button>
          </div>
        ) : (
          // Grid List
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {existingWords.map((word) => (
              <div
                key={word.id}
                className={`group bg-white rounded-2xl border shadow-sm transition-all duration-300 overflow-hidden flex flex-col
                  ${
                    playingWordId === word.id
                      ? "border-indigo-400 ring-2 ring-indigo-100 shadow-lg"
                      : "border-slate-200 hover:shadow-xl hover:shadow-slate-200/50 hover:border-indigo-200 hover:-translate-y-1"
                  }
                `}
              >
                {/* 1. Image Area */}
                <div className="relative h-48 w-full bg-slate-100 overflow-hidden">
                  {word.imageUrl ? (
                    <img
                      src={word.imageUrl}
                      alt={word.english}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-slate-300">
                      <ImageIcon className="w-12 h-12 mb-2" />
                      <span className="text-xs font-bold uppercase tracking-widest">
                        No Image
                      </span>
                    </div>
                  )}

                  {/* Badges Overlay */}
                  <div className="absolute top-3 left-3 flex flex-wrap gap-2">
                    {word.imageType === "AI_GENERATED" && (
                      <span className="px-2 py-1 bg-purple-500/90 backdrop-blur-sm text-white text-[10px] font-bold rounded-md shadow-sm border border-white/20">
                        AI
                      </span>
                    )}
                  </div>
                </div>

                {/* 2. Content Area */}
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex justify-between items-start mb-1 gap-2">
                    <h3
                      className="text-xl font-bold text-slate-800 line-clamp-1"
                      title={word.english}
                    >
                      {word.english}
                    </h3>

                    {/* --- 3. AUDIO BUTTON (Đã sửa) --- */}
                    {word.audioUrl && (
                      <button
                        onClick={() => handlePlayAudio(word)}
                        className={`
                          w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-all duration-300
                          ${
                            playingWordId === word.id
                              ? "bg-indigo-600 text-white shadow-md shadow-indigo-300 scale-110"
                              : "bg-indigo-50 text-indigo-500 hover:bg-indigo-100 hover:scale-105"
                          }
                        `}
                        title={
                          playingWordId === word.id
                            ? "Dừng phát"
                            : "Nghe phát âm"
                        }
                      >
                        {playingWordId === word.id ? (
                          <div className="flex gap-0.5 items-end h-3">
                            <span className="w-1 bg-white h-2 animate-[bounce_1s_infinite]"></span>
                            <span className="w-1 bg-white h-3 animate-[bounce_1.2s_infinite]"></span>
                            <span className="w-1 bg-white h-1 animate-[bounce_0.8s_infinite]"></span>
                          </div>
                        ) : (
                          <Volume2 className="w-5 h-5" />
                        )}
                      </button>
                    )}
                  </div>

                  <p
                    className="text-slate-500 font-medium mb-3 line-clamp-1"
                    title={word.vietnamese}
                  >
                    {word.vietnamese}
                  </p>

                  {word.example && (
                    <div className="mt-auto pt-3 border-t border-slate-100">
                      <p className="text-sm text-slate-400 italic line-clamp-2">
                        &quot;{word.example}&quot;
                      </p>
                    </div>
                  )}
                </div>

                {/* 3. Action Footer */}
                <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-3">
                  <div className="flex gap-2">
                    {/* Technical Info Badges */}
                    <span className="px-2 py-1 rounded bg-white border border-slate-200 text-[10px] font-bold text-slate-400 uppercase">
                      {word.imageType || "UPLOAD"}
                    </span>
                    <span className="px-2 py-1 rounded bg-white border border-slate-200 text-[10px] font-bold text-slate-400 uppercase">
                      {word.audioType || "RECORD"}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onEditWord(word)}
                      className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-white hover:shadow-sm rounded-lg transition-all"
                      title="Chỉnh sửa"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <div className="w-px h-4 bg-slate-200 mx-1"></div>
                    <button
                      onClick={() => onDeleteWord(word.id)}
                      className="p-2 text-slate-400 hover:text-red-600 hover:bg-white hover:shadow-sm rounded-lg transition-all"
                      title="Xóa"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
