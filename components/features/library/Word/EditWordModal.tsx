import { useState, useEffect, useRef } from "react";
import {
  X,
  Upload,
  Type,
  Languages,
  MessageSquare,
  Save,
  Image as ImageIcon,
  Volume2,
  Play,
  Pause,
} from "lucide-react";
import { DraftWord } from "@/lib/api";

interface EditWordModalProps {
  word: DraftWord;
  onSave: (word: DraftWord) => void;
  onClose: () => void;
}

export function EditWordModal({ word, onSave, onClose }: EditWordModalProps) {
  const [editingWord, setEditingWord] = useState<DraftWord>(word);

  // State quản lý Preview
  const [previewImageUrl, setPreviewImageUrl] = useState<string>(
    word.imageBase64 || word.imageUrl || ""
  );

  // State quản lý Audio
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioPreviewUrl, setAudioPreviewUrl] = useState<string>(
    word.audioUrl || ""
  );
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Chặn scroll body khi modal mở
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "unset";
    };
  }, []);

  // Cleanup audio khi đóng modal
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  // Xử lý thay đổi Ảnh
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const result = ev.target?.result as string;
        setPreviewImageUrl(result);
        setEditingWord((prev) => ({
          ...prev,
          imageFile: file,
          imageBase64: result,
          imageUrl: result,
          imageSource: "upload",
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  // Xử lý thay đổi Audio
  const handleAudioChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Tạo URL tạm để nghe thử
      const objectUrl = URL.createObjectURL(file);
      setAudioPreviewUrl(objectUrl);
      setEditingWord((prev) => ({
        ...prev,
        audioFile: file,
        audioUrl: objectUrl, // Lưu ý: Đây chỉ là URL tạm để UI hiển thị
        audioSource: "recording", // Đánh dấu là file upload
      }));

      // Reset player
      if (audioRef.current) {
        audioRef.current.pause();
        setIsPlaying(false);
      }
    }
  };

  // Logic phát Audio
  const toggleAudio = () => {
    if (!audioPreviewUrl) return;

    if (!audioRef.current || audioRef.current.src !== audioPreviewUrl) {
      audioRef.current = new Audio(audioPreviewUrl);
      audioRef.current.onended = () => setIsPlaying(false);
    }

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300"
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className="relative w-full max-w-3xl bg-white rounded-[2rem] shadow-2xl shadow-slate-900/20 overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 slide-in-from-bottom-4 duration-300">
        {/* Header */}
        <div className="flex items-center justify-between px-8 py-5 border-b border-slate-100 bg-white sticky top-0 z-10">
          <div>
            <h3 className="text-xl font-extrabold text-slate-800">
              Chỉnh sửa thẻ từ
            </h3>
            <p className="text-xs font-medium text-slate-400 mt-0.5">
              Cập nhật nội dung hình ảnh và âm thanh
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-all"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 h-full">
            {/* --- LEFT COLUMN: MEDIA (Image + Audio) --- */}
            <div className="flex flex-col gap-6">
              {/* 1. Image Editor */}
              <div className="space-y-3">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider">
                  <ImageIcon className="w-4 h-4" /> Hình ảnh
                </label>
                <div className="group relative aspect-square w-full rounded-2xl overflow-hidden border-2 border-slate-100 bg-slate-50 shadow-sm hover:shadow-md transition-all">
                  {previewImageUrl ? (
                    <>
                      <img
                        src={previewImageUrl}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                      {/* Overlay Upload Button */}
                      <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/20 transition-all flex items-center justify-center">
                        <label className="cursor-pointer opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300 bg-white/90 backdrop-blur-md text-slate-700 px-4 py-2.5 rounded-xl font-bold text-sm shadow-lg flex items-center gap-2 hover:bg-white hover:text-indigo-600">
                          <Upload className="w-4 h-4" /> Đổi ảnh
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageChange}
                            className="hidden"
                          />
                        </label>
                      </div>
                      {/* Badge Source */}
                      {editingWord.imageSource === "ai" && (
                        <span className="absolute top-3 right-3 px-2 py-1 bg-purple-500/90 backdrop-blur text-white text-[10px] font-bold rounded-lg shadow-sm flex items-center gap-1">
                          AI
                        </span>
                      )}
                    </>
                  ) : (
                    <label className="flex flex-col items-center justify-center w-full h-full cursor-pointer hover:bg-slate-100 transition-colors">
                      <div className="w-14 h-14 bg-indigo-50 rounded-full flex items-center justify-center mb-2">
                        <Upload className="w-6 h-6 text-indigo-400" />
                      </div>
                      <span className="text-sm font-bold text-slate-500">
                        Tải ảnh lên
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
              </div>

              {/* 2. Audio Player & Uploader */}
              <div className="space-y-3">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider">
                  <Volume2 className="w-4 h-4" /> Âm thanh
                </label>

                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex items-center gap-4">
                  {/* Play Button */}
                  <button
                    onClick={toggleAudio}
                    disabled={!audioPreviewUrl}
                    className={`
                      w-12 h-12 flex items-center justify-center rounded-full transition-all shadow-sm shrink-0
                      ${
                        !audioPreviewUrl
                          ? "bg-slate-200 text-slate-400 cursor-not-allowed"
                          : isPlaying
                          ? "bg-indigo-500 text-white shadow-indigo-200"
                          : "bg-white text-indigo-600 border border-indigo-100 hover:bg-indigo-50"
                      }
                    `}
                  >
                    {isPlaying ? (
                      <Pause className="w-5 h-5 fill-current" />
                    ) : (
                      <Play className="w-5 h-5 fill-current ml-0.5" />
                    )}
                  </button>

                  {/* Visualizer / Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-bold text-slate-700 truncate">
                        {audioPreviewUrl ? "Audio phát âm" : "Chưa có âm thanh"}
                      </span>
                      {/* Badge Source Audio */}
                      {editingWord.audioSource && (
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase ${
                            editingWord.audioSource === "tts"
                              ? "bg-purple-100 text-purple-600"
                              : "bg-emerald-100 text-emerald-600"
                          }`}
                        >
                          {editingWord.audioSource === "tts"
                            ? "AI Voice"
                            : "Upload"}
                        </span>
                      )}
                    </div>

                    {/* Visual Bar or Upload Text */}
                    {isPlaying ? (
                      <div className="flex gap-1 h-1.5 items-end">
                        {[...Array(12)].map((_, i) => (
                          <div
                            key={i}
                            className="w-1 bg-indigo-400 rounded-full animate-bounce"
                            style={{
                              animationDelay: `${i * 0.1}s`,
                              height: `${Math.random() * 100}%`,
                            }}
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full bg-indigo-400 w-0 ${
                            audioPreviewUrl ? "w-full" : ""
                          }`}
                        />
                      </div>
                    )}
                  </div>

                  {/* Upload Action */}
                  <label
                    className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-white rounded-lg cursor-pointer transition-all"
                    title="Thay đổi âm thanh"
                  >
                    <Upload className="w-5 h-5" />
                    <input
                      type="file"
                      accept="audio/*"
                      onChange={handleAudioChange}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>

            {/* --- RIGHT COLUMN: TEXT INPUTS --- */}
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-bold text-slate-700 uppercase tracking-wider">
                  <Type className="w-4 h-4 text-indigo-500" /> Tiếng Anh{" "}
                  <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={editingWord.english}
                  onChange={(e) =>
                    setEditingWord({ ...editingWord, english: e.target.value })
                  }
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all font-bold text-lg text-slate-800"
                />
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-bold text-slate-700 uppercase tracking-wider">
                  <Languages className="w-4 h-4 text-emerald-500" /> Tiếng Việt{" "}
                  <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={editingWord.vietnamese}
                  onChange={(e) =>
                    setEditingWord({
                      ...editingWord,
                      vietnamese: e.target.value,
                    })
                  }
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all font-medium text-slate-800"
                />
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-bold text-slate-700 uppercase tracking-wider">
                  <MessageSquare className="w-4 h-4 text-amber-500" /> Câu ví dụ
                </label>
                <textarea
                  value={editingWord.example || ""}
                  onChange={(e) =>
                    setEditingWord({ ...editingWord, example: e.target.value })
                  }
                  rows={4}
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 outline-none transition-all resize-none font-medium text-slate-600"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex gap-4 p-6 border-t border-slate-100 bg-slate-50/50">
          <button
            onClick={onClose}
            className="flex-1 px-6 py-3.5 bg-white border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50 hover:border-slate-300 transition-all"
          >
            Hủy bỏ
          </button>
          <button
            onClick={() => onSave(editingWord)}
            className="flex-1 px-6 py-3.5 bg-gradient-to-r from-indigo-600 to-blue-600 text-white font-bold rounded-xl hover:shadow-lg hover:shadow-indigo-500/30 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2"
          >
            <Save className="w-5 h-5" /> Lưu thay đổi
          </button>
        </div>
      </div>
    </div>
  );
}
