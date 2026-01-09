// src/components/features/library/create/WordInputForm.tsx
import { useState } from "react";
import {
  Loader2,
  Check,
  Search,
  PenLine,
  ChevronDown,
  ChevronUp,
  Wand2,
} from "lucide-react";
import { DraftWord } from "@/lib/api";
import { ErrorAlert } from "../VocabularySet/ErrorAlert";
import { ManualWordForm } from "./ManualWordForm";

interface WordInputFormProps {
  onAddWord: (word: DraftWord) => void;
  onGenerateAI: (english: string) => Promise<{
    vietnamese: string;
    example: string;
    imageBase64?: string;
    audioUrl?: string;
  }>;
  isGeneratingAI: boolean;
}

export function WordInputForm({
  onAddWord,
  onGenerateAI,
  isGeneratingAI,
}: WordInputFormProps) {
  // --- FORM DATA STATES ---
  const [inputEnglish, setInputEnglish] = useState("");
  const [inputVietnamese, setInputVietnamese] = useState("");
  const [inputExample, setInputExample] = useState("");

  // --- UI STATES ---
  const [isManualMode, setIsManualMode] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [isFocused, setIsFocused] = useState(false);

  // --- MEDIA STATES ---
  const [uploadedImage, setUploadedImage] = useState<File | null>(null);
  const [uploadedImagePreview, setUploadedImagePreview] = useState<
    string | null
  >(null);
  const [uploadedAudio, setUploadedAudio] = useState<File | null>(null);
  const [aiAudioUrl, setAiAudioUrl] = useState<string | null>(null);
  const [imageSource, setImageSource] = useState<"upload" | "ai" | null>(null);
  const [audioSource, setAudioSource] = useState<"recording" | "tts" | null>(
    null
  );

  const resetForm = () => {
    setInputEnglish("");
    setInputVietnamese("");
    setInputExample("");
    setUploadedImage(null);
    setUploadedImagePreview(null);
    setUploadedAudio(null);
    setAiAudioUrl(null);
    setImageSource(null);
    setAudioSource(null);
    setIsManualMode(false);
    setAiError(null);
  };

  const handleAIGenerate = async () => {
    if (!inputEnglish.trim()) {
      setAiError("Ba mẹ nhập từ tiếng Anh trước nhé!");
      return;
    }
    try {
      setAiError(null);
      const data = await onGenerateAI(inputEnglish.trim());
      if (data) {
        const newWord: DraftWord = {
          id: Date.now().toString(),
          english: inputEnglish.trim(),
          vietnamese: data.vietnamese || "",
          example: data.example || undefined,
          imageSource: "ai",
          imageUrl: "",
          imageBase64: data.imageBase64,
          imageFile: null,
          audioSource: "tts",
          audioUrl: data.audioUrl || "",
          audioFile: null,
        };
        onAddWord(newWord);
        resetForm();
      }
    } catch (error) {
      setAiError("Không tạo được, thử nhập thủ công nhé!");
    }
  };

  const handleSaveWord = () => {
    if (!inputEnglish.trim()) return setAiError("Thiếu từ tiếng Anh");
    if (!inputVietnamese.trim()) {
      setIsManualMode(true);
      return setAiError("Thiếu nghĩa tiếng Việt");
    }
    const finalAudioUrl = uploadedAudio
      ? URL.createObjectURL(uploadedAudio)
      : aiAudioUrl || "";
    const newWord: DraftWord = {
      id: Date.now().toString(),
      english: inputEnglish.trim(),
      vietnamese: inputVietnamese.trim(),
      example: inputExample.trim() || undefined,
      imageUrl: uploadedImagePreview || "",
      imageFile: uploadedImage,
      imageBase64: uploadedImagePreview,
      imageSource: imageSource,
      audioUrl: finalAudioUrl,
      audioFile: uploadedAudio,
      audioSource: audioSource,
    };
    onAddWord(newWord);
    resetForm();
  };

  return (
    <div className="bg-white/80 backdrop-blur-sm p-2 rounded-[2.5rem] transition-all duration-500">
      {/* 1. MAIN INPUT SECTION */}
      <div
        className={`
        relative bg-white rounded-[2rem] border-2 transition-all duration-300 overflow-hidden
        ${
          isManualMode
            ? "border-indigo-100 shadow-xl shadow-indigo-100/50"
            : isFocused
            ? "border-indigo-200 ring-4 ring-indigo-50 shadow-lg"
            : "border-slate-100 shadow-sm hover:border-slate-200"
        }
      `}
      >
        {/* Error Alert Overlay */}
        {aiError && (
          <div className="absolute top-0 left-0 right-0 z-20 animate-in slide-in-from-top-2 fade-in p-2">
            <ErrorAlert message={aiError} onDismiss={() => setAiError(null)} />
          </div>
        )}

        <div className="flex flex-col md:flex-row items-stretch">
          {/* A. INPUT FIELD */}
          <div className="flex-1 relative p-2">
            <div className="absolute top-1/2 -translate-y-1/2 left-6 text-slate-400 pointer-events-none">
              <Search
                className={`w-6 h-6 transition-colors duration-300 ${
                  isFocused || inputEnglish ? "text-indigo-500" : ""
                }`}
              />
            </div>
            <input
              type="text"
              value={inputEnglish}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              onChange={(e) => {
                setInputEnglish(e.target.value);
                if (aiError) setAiError(null);
              }}
              onKeyDown={(e) => e.key === "Enter" && handleAIGenerate()}
              placeholder="Nhập từ mới (VD: Elephant)..."
              className="w-full pl-14 pr-4 py-4 bg-transparent border-none outline-none text-xl font-bold text-slate-800 placeholder:text-slate-400 placeholder:font-medium"
            />
          </div>

          {/* B. ACTION BUTTONS */}
          <div className="flex items-center gap-2 p-2 pl-0 md:pl-2 border-t md:border-t-0 border-slate-100 bg-slate-50/50 md:bg-transparent">
            {/* Button 1: AI Magic */}
            <button
              type="button" // Luôn thêm type="button" để tránh submit form nhầm
              onClick={handleAIGenerate}
              disabled={isGeneratingAI || !inputEnglish.trim()}
              className={`
                  group relative px-5 py-3 rounded-xl font-bold text-sm transition-all duration-200
                  flex items-center justify-center gap-2
                  disabled:opacity-50 disabled:cursor-not-allowed
                  
                  /* STYLE CHÍNH: Nền tím nhạt, Chữ tím đậm */
                  bg-indigo-50 text-indigo-600 border border-indigo-100
                  
                  /* HOVER: Đậm hơn một chút, đổ bóng nhẹ */
                  hover:bg-indigo-100 hover:border-indigo-200 hover:shadow-sm hover:-translate-y-0.5
                  
                  /* ACTIVE: Nhấn xuống */
                  active:translate-y-0 active:scale-95
                `}
            >
              {isGeneratingAI ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-indigo-500" />
                  <span>Đang tạo...</span>
                </>
              ) : (
                <>
                  {/* Icon cây đũa thần tạo cảm giác Magic */}
                  <Wand2 className="w-4 h-4 text-indigo-500 group-hover:text-indigo-700 transition-colors" />
                  <span>Tạo bằng AI</span>
                </>
              )}
            </button>

            {/* Button 2: Manual / Save Toggle */}
            <button
              onClick={() => {
                if (!isManualMode) setIsManualMode(true);
                else handleSaveWord();
              }}
              className={`
                flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-all duration-300 shadow-sm
                ${
                  isManualMode
                    ? "bg-emerald-500 text-white hover:bg-emerald-600 shadow-emerald-200 hover:shadow-lg hover:-translate-y-0.5"
                    : "bg-slate-900 text-white hover:bg-slate-800 hover:shadow-lg hover:-translate-y-0.5"
                }
              `}
            >
              {isManualMode ? (
                <>
                  <Check className="w-4 h-4" /> Lưu lại
                </>
              ) : (
                <>
                  <PenLine className="w-4 h-4" /> Chi tiết
                  <ChevronDown className="w-3 h-3 opacity-50" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* 2. MANUAL FORM (EXPANDABLE) */}
      <div
        className={`
          grid transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)]
          ${
            isManualMode
              ? "grid-rows-[1fr] opacity-100 mt-4"
              : "grid-rows-[0fr] opacity-0"
          }
        `}
      >
        <div className="overflow-hidden">
          <div className="bg-white rounded-[2rem] border border-slate-200 p-6 md:p-8 shadow-sm relative">
            {/* Close Button Inside Form */}
            <button
              onClick={() => {
                setIsManualMode(false);
                resetForm();
              }}
              className="absolute top-6 right-6 p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
              title="Hủy bỏ"
            >
              <ChevronUp className="w-5 h-5" />
            </button>

            <ManualWordForm
              inputVietnamese={inputVietnamese}
              setInputVietnamese={setInputVietnamese}
              inputExample={inputExample}
              setInputExample={setInputExample}
              // Image Props
              uploadedImage={uploadedImage}
              setUploadedImage={(file) => {
                setUploadedImage(file);
                if (file) setImageSource("upload");
              }}
              uploadedImagePreview={uploadedImagePreview}
              setUploadedImagePreview={setUploadedImagePreview}
              // Audio Props
              uploadedAudio={uploadedAudio}
              setUploadedAudio={(file) => {
                setUploadedAudio(file);
                if (file) setAudioSource("recording");
              }}
              audioUrl={aiAudioUrl}
              onCancel={() => {
                setIsManualMode(false);
                resetForm();
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
