import {
  X,
  Loader2,
  Upload,
  Image as ImageIcon,
  Volume2,
  Mic,
  Wand2,
  Save,
  Languages,
  Type,
  AlignLeft,
  CheckCircle2,
} from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { apiClient } from "@/lib/api";
import { CreateWordDto } from "@/lib/api/types";

interface AddWordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (wordData: CreateWordDto) => Promise<boolean>;
  vocabularySetId: number;
}

export function AddWordModal(props: AddWordModalProps) {
  const { isOpen, onClose, onAdd, vocabularySetId } = props;

  const [english, setEnglish] = useState("");
  const [vietnamese, setVietnamese] = useState("");
  const [example, setExample] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [imageSource, setImageSource] = useState<"upload" | "ai" | null>(null);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [audioPreview, setAudioPreview] = useState("");
  const [audioSource, setAudioSource] = useState<"tts" | "recording" | null>(
    null
  );

  const [isGenerating, setIsGenerating] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  if (!isOpen) return null;

  const handleAIGenerate = async () => {
    if (!english.trim()) return;

    try {
      setIsGenerating(true);
      const preview = await apiClient.generatePreview(english.trim());

      setVietnamese(preview.vietnamese);
      setExample(preview.example || "");

      if (preview.imageBase64) {
        let finalImage = preview.imageBase64;
        if (!finalImage.startsWith("data:")) {
          finalImage = `data:image/png;base64,${finalImage}`;
        }
        setImagePreview(finalImage);
        setImageSource("ai");
      }

      const rawAudio = (preview as any).audioBase64 || preview.audioUrl;
      if (rawAudio) {
        let finalAudio = rawAudio;
        if (!finalAudio.startsWith("http") && !finalAudio.startsWith("data:")) {
          finalAudio = `data:audio/mp3;base64,${finalAudio}`;
        }
        setAudioPreview(finalAudio);
        setAudioSource("tts");
      }
    } catch (err) {
      console.error("AI Generate failed:", err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePlayAudio = () => {
    if (!audioPreview) return;

    if (isPlayingAudio && audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsPlayingAudio(false);
      return;
    }

    if (!audioRef.current || audioRef.current.src !== audioPreview) {
      audioRef.current = new Audio(audioPreview);
      audioRef.current.onended = () => setIsPlayingAudio(false);
      audioRef.current.onerror = () => {
        setIsPlayingAudio(false);
        alert("Không thể phát âm thanh này.");
      };
    }

    audioRef.current.play();
    setIsPlayingAudio(true);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImageSource("upload");
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAudioFile(file);
      setAudioSource("recording");
      const reader = new FileReader();
      reader.onloadend = () => setAudioPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async () => {
    if (!english.trim() || !vietnamese.trim()) return;

    try {
      setIsAdding(true);
      const wordData: CreateWordDto = {
        vocabularySetId,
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
      } else if (imageSource === "ai" && imagePreview) {
        wordData.imageUrl = imagePreview;
        wordData.imageType = "AI_GENERATED";
      }

      if (audioFile) {
        const formData = new FormData();
        formData.append("file", audioFile);
        const uploadResult = await apiClient.uploadFile(formData);
        wordData.audioUrl = uploadResult.url;
        wordData.audioType = audioSource === "recording" ? "RECORD" : "UPLOAD";
      } else if (audioSource === "tts" && audioPreview) {
        if (!audioPreview.startsWith("blob:")) {
          wordData.audioUrl = audioPreview;
          wordData.audioType = "TTS";
        }
      }

      const success = await onAdd(wordData);
      if (success) {
        setEnglish("");
        setVietnamese("");
        setExample("");
        setImageFile(null);
        setImagePreview("");
        setImageSource(null);
        setAudioFile(null);
        setAudioPreview("");
        setAudioSource(null);
        onClose();
      }
    } catch (err) {
      console.error("Add word failed:", err);
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
      <div className="bg-white rounded-none sm:rounded-xl w-full max-w-4xl h-[95vh] sm:h-auto sm:max-h-[90vh] overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200 flex flex-col border border-slate-200">
        {/* --- HEADER --- */}
        <div className="px-8 py-5 border-b border-slate-100 flex items-center justify-between bg-white shrink-0">
          <div>
            <h3 className="text-xl font-bold text-slate-900 tracking-tight">
              Thêm từ vựng mới
            </h3>
            <p className="text-sm text-slate-500 mt-0.5">
              Xây dựng bộ thẻ ghi nhớ của bạn
            </p>
          </div>
          <button
            onClick={onClose}
            className="group p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-400 hover:text-slate-900"
          >
            <X className="w-6 h-6 transition-transform group-hover:rotate-90 duration-300" />
          </button>
        </div>

        {/* --- CONTENT --- */}
        <div className="flex-1 overflow-y-auto p-8 bg-slate-50/50">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* LEFT COLUMN: INPUTS */}
            <div className="lg:col-span-7 space-y-6">
              {/* English Input Block */}
              <div className="bg-white p-1 rounded-xl shadow-sm border border-slate-200 group focus-within:ring-2 focus-within:ring-slate-900 focus-within:border-transparent transition-all">
                <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-100">
                  <Languages className="w-4 h-4 text-slate-400" />
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Tiếng Anh <span className="text-red-500">*</span>
                  </label>
                </div>
                <div className="p-2 flex gap-2">
                  <input
                    type="text"
                    value={english}
                    onChange={(e) => setEnglish(e.target.value)}
                    className="flex-1 px-3 py-2 bg-transparent text-lg font-bold text-slate-900 placeholder:text-slate-300 outline-none"
                    placeholder="VD: Elephant"
                    onKeyDown={(e) =>
                      e.key === "Enter" && english.trim() && handleAIGenerate()
                    }
                    autoFocus
                  />
                  <button
                    onClick={handleAIGenerate}
                    disabled={isGenerating || !english.trim()}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-semibold text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    {isGenerating ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Wand2 className="w-4 h-4" />
                    )}
                    <span>AI Fill</span>
                  </button>
                </div>
              </div>

              {/* Vietnamese Input Block */}
              <div className="bg-white p-1 rounded-xl shadow-sm border border-slate-200 group focus-within:ring-2 focus-within:ring-slate-900 focus-within:border-transparent transition-all">
                <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-100">
                  <Type className="w-4 h-4 text-slate-400" />
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Tiếng Việt <span className="text-red-500">*</span>
                  </label>
                </div>
                <div className="p-2">
                  <input
                    type="text"
                    value={vietnamese}
                    onChange={(e) => setVietnamese(e.target.value)}
                    className="w-full px-3 py-2 bg-transparent text-lg font-medium text-slate-900 placeholder:text-slate-300 outline-none"
                    placeholder="VD: Con voi"
                  />
                </div>
              </div>

              {/* Example Input Block */}
              <div className="bg-white p-1 rounded-xl shadow-sm border border-slate-200 group focus-within:ring-2 focus-within:ring-slate-900 focus-within:border-transparent transition-all">
                <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-100">
                  <AlignLeft className="w-4 h-4 text-slate-400" />
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Ví dụ
                  </label>
                </div>
                <div className="p-2">
                  <textarea
                    value={example}
                    onChange={(e) => setExample(e.target.value)}
                    className="w-full px-3 py-2 bg-transparent text-base text-slate-700 placeholder:text-slate-300 outline-none resize-none h-24"
                    placeholder="VD: The elephant is big."
                  />
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: MEDIA */}
            <div className="lg:col-span-5 space-y-6">
              {/* Image Upload */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">
                  Hình ảnh
                </label>
                <div className="w-full aspect-video bg-white rounded-xl border-2 border-dashed border-slate-300 hover:border-slate-400 transition-colors overflow-hidden relative group">
                  {imagePreview ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="w-full h-full object-contain p-4"
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                        <label
                          className="p-2 bg-white rounded-lg cursor-pointer hover:bg-slate-100 transition-colors"
                          title="Thay đổi"
                        >
                          <Upload className="w-4 h-4 text-slate-700" />
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            className="hidden"
                          />
                        </label>
                        <button
                          onClick={() => {
                            setImagePreview("");
                            setImageFile(null);
                            setImageSource(null);
                          }}
                          className="p-2 bg-white rounded-lg hover:bg-red-50 text-red-500 transition-colors"
                          title="Xóa"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      {imageSource === "ai" && (
                        <div className="absolute top-2 right-2 px-2 py-1 bg-black/70 backdrop-blur-sm text-white text-[10px] font-bold rounded flex items-center gap-1">
                          <Wand2 className="w-3 h-3" /> AI
                        </div>
                      )}
                    </>
                  ) : (
                    <label className="flex flex-col items-center justify-center w-full h-full cursor-pointer hover:bg-slate-50 transition-colors">
                      <div className="p-3 bg-slate-100 rounded-full mb-3 text-slate-400 group-hover:text-slate-600 transition-colors">
                        <ImageIcon className="w-6 h-6" />
                      </div>
                      <span className="text-sm font-semibold text-slate-600">
                        Tải ảnh lên
                      </span>
                      <span className="text-xs text-slate-400 mt-1">
                        hoặc kéo thả
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
              </div>

              {/* Audio Upload */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">
                  Phát âm
                </label>

                <div className="w-full h-[120px] bg-white rounded-xl border-2 border-dashed border-slate-300 hover:border-slate-400 transition-colors relative group flex items-center justify-center overflow-hidden">
                  {audioPreview ? (
                    <div className="flex flex-col items-center gap-3 w-full p-4">
                      <div className="flex items-center justify-between w-full bg-slate-50 rounded-lg p-2 border border-slate-200">
                        <button
                          onClick={handlePlayAudio}
                          className={`w-10 h-10 flex items-center justify-center rounded-lg transition-all ${
                            isPlayingAudio
                              ? "bg-slate-900 text-white"
                              : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
                          }`}
                        >
                          <Volume2 className="w-5 h-5" />
                        </button>

                        <div className="flex flex-col items-end">
                          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                            {audioSource === "tts" ? "AI Voice" : "Audio File"}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            Ready to play
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          setAudioPreview("");
                          setAudioFile(null);
                          setAudioSource(null);
                          if (audioRef.current) {
                            audioRef.current.pause();
                            audioRef.current = null;
                          }
                          setIsPlayingAudio(false);
                        }}
                        className="text-xs font-medium text-red-500 hover:underline flex items-center gap-1"
                      >
                        <X className="w-3 h-3" /> Gỡ bỏ
                      </button>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center w-full h-full cursor-pointer hover:bg-slate-50 transition-colors">
                      <div className="p-3 bg-slate-100 rounded-full mb-3 text-slate-400 group-hover:text-slate-600 transition-colors">
                        <Mic className="w-6 h-6" />
                      </div>
                      <span className="text-sm font-semibold text-slate-600">
                        Tải âm thanh
                      </span>
                      <input
                        type="file"
                        accept="audio/*"
                        onChange={handleAudioUpload}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* --- FOOTER --- */}
        <div className="px-8 py-5 border-t border-slate-100 bg-white flex justify-end gap-3 shrink-0">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-lg text-slate-600 font-bold hover:bg-slate-100 transition-colors text-sm"
          >
            Hủy bỏ
          </button>
          <button
            onClick={handleSubmit}
            disabled={isAdding || !english.trim() || !vietnamese.trim()}
            className="px-8 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-bold shadow-lg shadow-slate-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none flex items-center gap-2 text-sm transition-all active:scale-95"
          >
            {isAdding ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>Lưu từ vựng</span>
          </button>
        </div>
      </div>
    </div>
  );
}
