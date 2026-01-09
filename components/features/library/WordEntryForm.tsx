// components/features/library/WordEntryForm.tsx
"use client";

import { useState } from "react";
import { Loader2, Upload } from "lucide-react";
import { apiClient, DraftWord } from "@/lib/api";

interface WordEntryFormProps {
  onAdd: (word: DraftWord) => void;
  isManualMode: boolean;
  setIsManualMode: (mode: boolean) => void;
}

export function WordEntryForm({
  onAdd,
  isManualMode,
  setIsManualMode,
}: WordEntryFormProps) {
  const [inputEnglish, setInputEnglish] = useState("");
  const [inputVietnamese, setInputVietnamese] = useState("");
  const [inputExample, setInputExample] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // States cho Manual Upload
  const [uploadedImage, setUploadedImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const resetForm = () => {
    setInputEnglish("");
    setInputVietnamese("");
    setInputExample("");
    setUploadedImage(null);
    setPreview(null);
    setError(null);
  };

  const handleAI = async () => {
    if (!inputEnglish.trim())
      return setError("Nhập từ tiếng Anh trước nhé ba mẹ!");
    setIsGenerating(true);
    setError(null);
    try {
      const res = await apiClient.generatePreview(inputEnglish.trim());
      onAdd({
        id: Date.now().toString(),
        english: res.english,
        vietnamese: res.vietnamese,
        example: res.example || "",
        imageUrl: "",
        imageBase64: res.imageBase64?.startsWith("data:")
          ? res.imageBase64
          : `data:image/png;base64,${res.imageBase64}`,
        imageSource: "ai",
        audioUrl: res.audioUrl,
        audioSource: "tts",
      });
      resetForm();
    } catch (err) {
      setError("AI đang bận một chút, ba mẹ thử lại nhé!");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleManual = () => {
    if (!isManualMode) return setIsManualMode(true);
    if (!inputEnglish || !inputVietnamese)
      return setError("Điền đủ từ và nghĩa nhé!");

    onAdd({
      id: Date.now().toString(),
      english: inputEnglish,
      vietnamese: inputVietnamese,
      example: inputExample,
      imageUrl: preview || "",
      imageFile: uploadedImage,
      imageBase64: preview,
      imageSource: uploadedImage ? "upload" : null,
      audioUrl: "",
      audioSource: null,
    });
    resetForm();
    setIsManualMode(false);
  };

  return (
    <div className="bg-white rounded-[2rem] border-2 border-slate-100 p-8 shadow-sm">
      <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
        <div className="w-2 h-6 bg-indigo-500 rounded-full" />
        Thêm từ vựng mới
      </h2>

      {error && (
        <p className="text-red-500 text-sm mb-4 font-bold">⚠️ {error}</p>
      )}

      <div className="space-y-4">
        <input
          type="text"
          value={inputEnglish}
          onChange={(e) => setInputEnglish(e.target.value)}
          placeholder="Nhập từ tiếng Anh (VD: Elephant)"
          className="w-full px-6 py-4 bg-slate-50 border-2 border-transparent focus:border-indigo-500 focus:bg-white rounded-2xl outline-none transition-all text-lg font-bold"
        />

        <div className="flex gap-3">
          <button
            onClick={handleAI}
            disabled={isGenerating || !inputEnglish}
            className="flex-[2] py-4 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-2xl font-bold hover:opacity-90 disabled:grayscale transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-100"
          >
            {isGenerating && <Loader2 className="animate-spin w-5 h-5" />}
            Tạo bằng AI
          </button>

          <button
            onClick={handleManual}
            className={`flex-1 py-4 rounded-2xl font-bold transition-all border-2 ${
              isManualMode
                ? "bg-emerald-500 border-emerald-500 text-white"
                : "bg-white border-slate-200 text-slate-600 hover:border-slate-300"
            }`}
          >
            {isManualMode ? "Xác nhận" : "Thêm thủ công"}
          </button>
        </div>

        {isManualMode && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 animate-in fade-in zoom-in-95">
            <input
              placeholder="Nghĩa tiếng Việt"
              value={inputVietnamese}
              onChange={(e) => setInputVietnamese(e.target.value)}
              className="px-5 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl outline-none focus:border-indigo-300"
            />
            <input
              placeholder="Câu ví dụ (Tùy chọn)"
              value={inputExample}
              onChange={(e) => setInputExample(e.target.value)}
              className="px-5 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl outline-none focus:border-indigo-300"
            />
            <div className="md:col-span-2">
              <label className="flex items-center justify-center w-full h-32 border-2 border-dashed border-slate-200 rounded-2xl hover:bg-slate-50 cursor-pointer overflow-hidden group">
                {preview ? (
                  <img src={preview} className="w-full h-full object-cover" />
                ) : (
                  <div className="text-center">
                    <Upload className="w-6 h-6 mx-auto text-slate-400 group-hover:text-indigo-500 transition-colors" />
                    <span className="text-xs font-bold text-slate-400 mt-2 block">
                      Tải ảnh lên
                    </span>
                  </div>
                )}
                <input
                  type="file"
                  className="hidden"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setUploadedImage(file);
                      setPreview(URL.createObjectURL(file));
                    }
                  }}
                />
              </label>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
