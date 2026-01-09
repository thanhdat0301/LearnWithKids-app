// src/components/features/library/create/ManualWordForm.tsx
import { ImageIcon, Upload, X, Mic, Volume2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface ManualWordFormProps {
  inputVietnamese: string;
  setInputVietnamese: (val: string) => void;
  inputExample: string;
  setInputExample: (val: string) => void;

  uploadedImage: File | null;
  setUploadedImage: (file: File | null) => void;
  uploadedImagePreview: string | null;
  setUploadedImagePreview: (preview: string | null) => void;

  uploadedAudio: File | null;
  setUploadedAudio: (file: File | null) => void;

  // 👇 THÊM PROP NÀY: Để nhận link audio từ AI
  audioUrl?: string | null;

  onCancel: () => void;
}

export function ManualWordForm({
  inputVietnamese,
  setInputVietnamese,
  inputExample,
  setInputExample,
  uploadedImage,
  setUploadedImage,
  uploadedImagePreview,
  setUploadedImagePreview,
  uploadedAudio,
  setUploadedAudio,
  audioUrl, // 👇 Lấy prop này ra
  onCancel,
}: ManualWordFormProps) {
  // Ref cho thẻ audio để play nhạc
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  // Xử lý khi user chọn ảnh
  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedImage(file);
      const reader = new FileReader();
      reader.onload = (ev) =>
        setUploadedImagePreview(ev.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  // Xử lý khi user chọn audio file
  const handleAudioSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setUploadedAudio(file);
  };

  // Logic kiểm tra xem đang có audio hay không (File Upload HOẶC AI URL)
  // Ưu tiên file upload nếu user tải đè lên
  const activeAudioSource = uploadedAudio ? "file" : audioUrl ? "ai" : null;

  const handlePlayAudio = () => {
    if (audioRef.current) {
      audioRef.current.play();
      setIsPlaying(true);
      audioRef.current.onended = () => setIsPlaying(false);
    }
  };

  return (
    <div className="mt-6 pt-6 border-t border-dashed border-slate-200 animate-in fade-in slide-in-from-top-4 duration-500">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* CỘT TRÁI: TEXT */}
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Nghĩa tiếng Việt <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={inputVietnamese}
              onChange={(e) => setInputVietnamese(e.target.value)}
              placeholder="VD: Con voi"
              className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all font-medium text-slate-800"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Câu ví dụ (Tùy chọn)
            </label>
            <textarea
              value={inputExample}
              onChange={(e) => setInputExample(e.target.value)}
              placeholder="VD: The elephant is big"
              rows={3}
              className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all resize-none font-medium text-slate-600"
            />
          </div>
        </div>

        {/* CỘT PHẢI: MEDIA */}
        <div className="space-y-6">
          {/* --- ẢNH (Giữ nguyên logic cũ) --- */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Hình ảnh minh họa
            </label>
            <div className="relative w-full aspect-video">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageSelect}
                className="hidden"
                id="image-upload"
              />

              {uploadedImagePreview ? (
                <div className="relative w-full h-full rounded-xl overflow-hidden border border-slate-200 group">
                  <img
                    src={uploadedImagePreview}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                  <button
                    onClick={() => {
                      setUploadedImage(null);
                      setUploadedImagePreview(null);
                    }}
                    className="absolute top-2 right-2 p-1.5 bg-white/90 text-slate-600 rounded-full shadow-sm hover:text-red-500 hover:bg-white transition-all transform hover:scale-110"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <label
                  htmlFor="image-upload"
                  className="flex flex-col items-center justify-center w-full h-full border-2 border-dashed border-slate-300 rounded-xl hover:border-indigo-400 hover:bg-slate-50 transition cursor-pointer group"
                >
                  <div className="p-3 bg-white rounded-full shadow-sm mb-2 group-hover:scale-110 transition-transform">
                    <ImageIcon className="w-6 h-6 text-indigo-400" />
                  </div>
                  <span className="text-sm font-bold text-slate-500 group-hover:text-indigo-600">
                    Tải ảnh lên
                  </span>
                </label>
              )}
            </div>
          </div>

          {/* --- ÂM THANH (Logic Mới) --- */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Âm thanh
            </label>
            <input
              type="file"
              accept="audio/*"
              onChange={handleAudioSelect}
              className="hidden"
              id="audio-upload"
            />

            {/* Hiển thị Audio Player nếu có File upload HOẶC có Link AI */}
            {activeAudioSource ? (
              <div className="flex items-center gap-3 p-3 bg-emerald-50 border border-emerald-200 rounded-xl animate-in zoom-in-95">
                {/* Icon Play/Pause */}
                <button
                  onClick={handlePlayAudio}
                  className="p-3 bg-white rounded-full text-emerald-600 shadow-sm hover:scale-110 transition-transform flex-shrink-0"
                >
                  {isPlaying ? (
                    <Volume2 className="w-5 h-5 animate-pulse" />
                  ) : (
                    <Mic className="w-5 h-5" />
                  )}
                </button>

                <div className="flex-1 min-w-0">
                  {activeAudioSource === "file" ? (
                    // Trường hợp 1: File tải lên
                    <>
                      <p className="text-sm font-bold text-emerald-800 truncate">
                        {uploadedAudio?.name}
                      </p>
                      <p className="text-xs text-emerald-600 font-medium">
                        File tải lên
                      </p>
                    </>
                  ) : (
                    // Trường hợp 2: Link từ AI
                    <>
                      <p className="text-sm font-bold text-emerald-800 truncate">
                        Phát âm AI (Mỹ)
                      </p>
                      <p className="text-xs text-emerald-600 font-medium">
                        Tự động tạo
                      </p>
                      {/* Audio element ẩn để phát nhạc */}
                      <audio ref={audioRef} src={audioUrl || ""} />
                    </>
                  )}
                </div>

                {/* Nút Xóa */}
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    // Nếu là file thì xóa file, nếu là AI url thì có thể cần callback xóa url từ cha (nhưng ở đây ta chỉ cần set null file là đủ nếu ưu tiên file)
                    // Tuy nhiên để UI nhất quán, ta cứ giả lập xóa bằng cách setUploadedAudio(null)
                    // Lưu ý: audioUrl là props nên không xóa trực tiếp được, nhưng người dùng có thể tải file khác đè lên.
                    setUploadedAudio(null);
                  }}
                  className="p-2 text-emerald-400 hover:text-red-500 hover:bg-emerald-100 rounded-lg transition-colors"
                  title="Xóa / Tải file khác"
                >
                  {activeAudioSource === "file" ? (
                    <X className="w-5 h-5" />
                  ) : null}
                  {/* Nếu là AI thì không hiện nút Xóa, vì nó là mặc định. Muốn đổi thì tải file đè lên */}
                </button>

                {/* Nếu đang dùng AI, hiển thị nút upload nhỏ để người dùng muốn ghi đè */}
                {activeAudioSource === "ai" && (
                  <label
                    htmlFor="audio-upload"
                    className="p-2 text-emerald-500 hover:text-emerald-700 hover:bg-emerald-100 rounded-lg cursor-pointer"
                    title="Tải file khác đè lên"
                  >
                    <Upload className="w-5 h-5" />
                  </label>
                )}
              </div>
            ) : (
              // Không có gì cả -> Hiện nút Upload
              <label
                htmlFor="audio-upload"
                className="flex items-center gap-3 p-3 bg-slate-50 border-2 border-dashed border-slate-300 rounded-xl cursor-pointer hover:bg-slate-100 hover:border-indigo-300 transition-all group"
              >
                <div className="p-2 bg-white rounded-full shadow-sm text-slate-400 group-hover:text-indigo-500">
                  <Upload className="w-5 h-5" />
                </div>
                <span className="text-sm font-bold text-slate-500 group-hover:text-indigo-600">
                  Tải file ghi âm
                </span>
              </label>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="flex justify-end mt-8">
        <button
          onClick={onCancel}
          className="px-6 py-2.5 text-sm font-bold text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-all"
        >
          Hủy bỏ / Đóng lại
        </button>
      </div>
    </div>
  );
}
