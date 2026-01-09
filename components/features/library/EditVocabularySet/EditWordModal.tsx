import {
  X,
  Loader2,
  Upload,
  ImageIcon,
  Volume2,
  Save,
  Type,
  Languages,
  Image as ImageIconLucide,
  Mic,
} from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { apiClient } from "@/lib/api";
import { UpdateWordDto } from "@/lib/api/types";
import { ExistingWord } from "./types";

interface EditWordModalProps {
  isOpen: boolean;
  word: ExistingWord | null;
  onClose: () => void;
  onUpdate: (wordId: number, wordData: UpdateWordDto) => Promise<boolean>;
}

export function EditWordModal(props: EditWordModalProps) {
  const { isOpen, word, onClose, onUpdate } = props;

  // Form States
  const [english, setEnglish] = useState("");
  const [vietnamese, setVietnamese] = useState("");
  const [example, setExample] = useState("");

  // Media States
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [audioPreview, setAudioPreview] = useState("");

  const [isUpdating, setIsUpdating] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  // Load data when modal opens
  useEffect(() => {
    if (word && isOpen) {
      setEnglish(word.english);
      setVietnamese(word.vietnamese);
      setExample(word.example || "");
      setImagePreview(word.imageUrl || "");
      setAudioPreview(word.audioUrl || "");
      setImageFile(null);
      setAudioFile(null);
    }
  }, [word, isOpen]);

  if (!isOpen || !word) return null;

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAudioFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setAudioPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async () => {
    if (!english.trim() || !vietnamese.trim()) return;

    try {
      setIsUpdating(true);
      const wordData: UpdateWordDto = {
        english: english.trim(),
        vietnamese: vietnamese.trim(),
        example: example.trim() || undefined,
      };

      if (imageFile) {
        const formData = new FormData();
        formData.append("file", imageFile);
        const uploadResult = await apiClient.uploadFile(formData);
        wordData.imageUrl = uploadResult.url;
        wordData.imageType = "UPLOAD";
      }

      if (audioFile) {
        const formData = new FormData();
        formData.append("file", audioFile);
        const uploadResult = await apiClient.uploadFile(formData);
        wordData.audioUrl = uploadResult.url;
        wordData.audioType = "UPLOAD";
      }

      const success = await onUpdate(word.id, wordData);
      if (success) onClose();
    } catch (err) {
      console.error("Update word failed:", err);
      alert("Cập nhật thất bại. Vui lòng thử lại.");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-in fade-in duration-300">
      <div className="bg-white rounded-[2.5rem] w-full max-w-5xl shadow-2xl animate-in zoom-in-95 duration-300 overflow-hidden flex flex-col max-h-[92vh] border border-slate-200/50">
        {/* --- HEADER with subtle gradient background --- */}
        <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-slate-50 via-white to-slate-50 shrink-0">
          <div>
            <h3 className="text-2xl font-black text-slate-800 bg-clip-text text-transparent bg-gradient-to-r from-slate-800 to-indigo-800">
              Chỉnh sửa từ vựng
            </h3>
            <p className="text-sm text-slate-500 font-medium mt-1">
              Cập nhật nội dung thẻ ghi nhớ
            </p>
          </div>
          <button
            onClick={onClose}
            className="group p-2.5 bg-white border border-slate-200 rounded-full hover:bg-red-50 hover:border-red-200 hover:text-red-500 transition-all duration-300 hover:rotate-90 shadow-sm"
          >
            <X className="w-6 h-6 text-slate-400 group-hover:text-red-500 transition-colors" />
          </button>
        </div>

        {/* --- BODY --- */}
        <div className="flex-1 overflow-y-auto p-8 bg-slate-50/80 custom-scrollbar">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* LEFT COLUMN: TEXT INFO (Added color accents to labels and focus states) */}
            <div className="space-y-6">
              <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm space-y-6 relative overflow-hidden">
                {/* Decorative background blob */}
                <div className="absolute top-0 right-0 -mt-10 -mr-10 w-32 h-32 bg-blue-50 rounded-full blur-3xl opacity-50 pointer-events-none"></div>

                <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-3 mb-6 flex items-center gap-2">
                  <Type className="w-4 h-4" /> Thông tin cơ bản
                </h4>

                {/* English Input (Blue Accent) */}
                <div className="space-y-2 group">
                  <label className="text-sm font-bold text-blue-700/70 flex items-center gap-1.5">
                    Tiếng Anh <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={english}
                      onChange={(e) => setEnglish(e.target.value)}
                      className="w-full pl-12 pr-4 py-4 bg-blue-50/30 border-2 border-blue-100/50 rounded-2xl focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none font-bold text-xl text-slate-800 transition-all placeholder:text-blue-300/50 placeholder:font-normal"
                      placeholder="VD: Elephant"
                    />
                    <Languages className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-blue-400/70 group-focus-within:text-blue-500 transition-colors" />
                  </div>
                </div>

                {/* Vietnamese Input (Green Accent) */}
                <div className="space-y-2 group mt-4">
                  <label className="text-sm font-bold text-emerald-700/70 flex items-center gap-1.5">
                    Tiếng Việt <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={vietnamese}
                      onChange={(e) => setVietnamese(e.target.value)}
                      className="w-full pl-12 pr-4 py-4 bg-emerald-50/30 border-2 border-emerald-100/50 rounded-2xl focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none font-bold text-xl text-slate-800 transition-all placeholder:text-emerald-300/50 placeholder:font-normal"
                      placeholder="VD: Con voi"
                    />
                    <Languages className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-emerald-400/70 group-focus-within:text-emerald-500 transition-colors" />
                  </div>
                </div>

                {/* Example Input (Purple Accent) */}
                <div className="space-y-2 group mt-4">
                  <label className="text-sm font-bold text-purple-700/70 flex items-center gap-1.5">
                    {" "}
                    Câu ví dụ
                  </label>
                  <textarea
                    value={example}
                    onChange={(e) => setExample(e.target.value)}
                    className="w-full px-5 py-4 bg-purple-50/30 border-2 border-purple-100/50 rounded-2xl focus:bg-white focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10 outline-none text-slate-700 font-medium transition-all placeholder:text-purple-300/50 placeholder:font-normal resize-none h-28 leading-relaxed"
                    placeholder="Nhập một câu ví dụ hay..."
                  />
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: MEDIA (Added color accents to headers and buttons) */}
            <div className="space-y-6">
              {/* Image Section (Pink/Rose Accent) */}
              <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm space-y-5 relative overflow-hidden">
                {/* Decorative background blob */}
                <div className="absolute top-0 left-0 -mt-10 -ml-10 w-32 h-32 bg-pink-50 rounded-full blur-3xl opacity-50 pointer-events-none"></div>

                <h4 className="text-sm font-bold text-pink-700/70 uppercase tracking-wider border-b border-pink-100 pb-3 flex items-center justify-between relative z-10">
                  <span className="flex items-center gap-2">
                    <ImageIconLucide className="w-4 h-4" /> Hình ảnh
                  </span>
                  {imageFile && (
                    <span className="text-[10px] font-bold text-pink-600 bg-pink-100 px-2.5 py-1 rounded-full animate-pulse">
                      MỚI
                    </span>
                  )}
                </h4>

                <div className="relative group w-full aspect-video bg-slate-100 rounded-2xl overflow-hidden border-2 border-dashed border-pink-200/50 hover:border-pink-400 flex items-center justify-center transition-all duration-300">
                  {imagePreview ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-full h-full object-contain bg-white/50 backdrop-blur-sm p-2"
                    />
                  ) : (
                    <div className="flex flex-col items-center text-pink-300/70 group-hover:text-pink-400 transition-colors">
                      <ImageIcon className="w-12 h-12 mb-3 opacity-80" />
                      <span className="text-sm font-bold">
                        Chưa có ảnh minh họa
                      </span>
                    </div>
                  )}

                  {/* Upload Overlay */}
                  <label className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col items-center justify-center cursor-pointer text-white backdrop-blur-[3px]">
                    <div className="bg-pink-500 p-3 rounded-full mb-3 shadow-lg">
                      <Upload className="w-6 h-6" />
                    </div>
                    <span className="font-bold text-sm">Tải ảnh mới lên</span>
                    <span className="text-xs opacity-80 mt-1 font-medium">
                      PNG, JPG (Max 5MB)
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* Audio Section (Violet/Indigo Accent) */}
              <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm space-y-5 relative overflow-hidden">
                {/* Decorative background blob */}
                <div className="absolute bottom-0 right-0 -mb-10 -mr-10 w-32 h-32 bg-violet-50 rounded-full blur-3xl opacity-50 pointer-events-none"></div>

                <h4 className="text-sm font-bold text-violet-700/70 uppercase tracking-wider border-b border-violet-100 pb-3 flex items-center justify-between relative z-10">
                  <span className="flex items-center gap-2">
                    <Mic className="w-4 h-4" /> Âm thanh
                  </span>
                  {audioFile && (
                    <span className="text-[10px] font-bold text-violet-600 bg-violet-100 px-2.5 py-1 rounded-full animate-pulse">
                      MỚI
                    </span>
                  )}
                </h4>

                <div className="bg-violet-50/50 rounded-2xl p-5 border border-violet-100 relative z-10">
                  {audioPreview ? (
                    <div className="bg-white rounded-xl p-2 shadow-sm border border-violet-100 mb-4">
                      <audio
                        ref={audioRef}
                        src={audioPreview}
                        controls
                        className="w-full h-10"
                      />
                    </div>
                  ) : (
                    <div className="flex items-center gap-3 text-violet-400 mb-5 px-2 py-2 bg-white/60 rounded-xl border border-dashed border-violet-200">
                      <div className="p-2 bg-violet-100 rounded-full">
                        <Volume2 className="w-5 h-5" />
                      </div>
                      <span className="text-sm font-medium italic">
                        Chưa có file ghi âm
                      </span>
                    </div>
                  )}

                  <label className="flex items-center justify-center gap-2 w-full py-3.5 bg-white border-2 border-violet-200 text-violet-600 hover:bg-violet-600 hover:text-white hover:border-transparent rounded-xl font-bold text-sm cursor-pointer transition-all duration-300 shadow-sm hover:shadow-md group">
                    <Upload className="w-5 h-5 group-hover:-translate-y-0.5 transition-transform" />
                    {audioPreview
                      ? "Thay đổi file âm thanh"
                      : "Tải file âm thanh lên"}
                    <input
                      type="file"
                      accept="audio/*"
                      onChange={handleAudioUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* --- FOOTER --- */}
        <div className="px-8 py-6 border-t border-slate-200 bg-white flex items-center justify-end gap-4 shrink-0 relative z-20">
          <button
            onClick={onClose}
            className="px-8 py-3.5 rounded-xl border-2 border-slate-200 text-slate-600 font-bold hover:bg-slate-100 hover:text-slate-800 transition-all"
          >
            Hủy bỏ
          </button>

          {/* 🔥 UPDATED SAVE BUTTON WITH VIBRANT GRADIENT 🔥 */}
          <button
            onClick={handleSubmit}
            disabled={isUpdating || !english.trim() || !vietnamese.trim()}
            className="px-10 py-3.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white rounded-xl font-bold shadow-lg shadow-emerald-200/50 disabled:opacity-50 disabled:shadow-none flex items-center gap-2.5 transition-all active:scale-95 hover:-translate-y-0.5"
          >
            {isUpdating ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Đang lưu...</span>
              </>
            ) : (
              <>
                <Save className="w-5 h-5" />
                <span>Lưu thay đổi</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
