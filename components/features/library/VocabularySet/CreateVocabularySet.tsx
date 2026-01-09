"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Loader2,
  BookOpen,
  Keyboard,
  Wand2,
  ChevronRight,
  Plus,
  X,
} from "lucide-react";

// API & Types
import { apiClient, ICON_LIBRARY } from "@/lib/api";
import type { CreateVocabularySetDto, DraftWord } from "@/lib/api";
import { ProgressSteps } from "./ProgressSteps";
import { WordInputForm } from "../Word/WordInputForm"; // Giữ nguyên component form của bạn
import { WordsList } from "../Word/WordsList";
import { ReviewStep } from "../Word/ReviewStep";
import { EditWordModal } from "../Word/EditWordModal";
import { BasicInfoStep } from "./BasicInfoStep";

export function CreateVocabularySet() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);

  // --- STATES: FORM INFO ---
  const [lessonTitle, setLessonTitle] = useState("");
  const [selectedIcon, setSelectedIcon] = useState("📚");
  const [description, setDescription] = useState("");
  const [topic, setTopic] = useState("");

  // --- STATES: DATA ---
  const [words, setWords] = useState<DraftWord[]>([]);
  const [editingWord, setEditingWord] = useState<DraftWord | null>(null);

  // --- STATES: UI CONTROLS (NEW) ---
  const [isAddModalOpen, setIsAddModalOpen] = useState(false); // Thay thế showManualInput
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [isGeneratingByTopic, setIsGeneratingByTopic] = useState(false);
  const [topicSuggestions, setTopicSuggestions] = useState<
    import("@/lib/api").WordSuggestion[]
  >([]);

  // --- STATES: SAVING ---
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Helper
  const getAbsoluteAudioUrl = (url: string | null | undefined): string => {
    if (!url) return "";
    if (url.startsWith("http://") || url.startsWith("https://")) return url;
    return `/api${url}`;
  };

  // ===== HANDLERS: STEP 2 (ADD WORDS) =====

  // 1. Tạo gợi ý từ vựng theo chủ đề
  const handleGenerateByTopic = async () => {
    setIsAddModalOpen(false);
    if (!topic.trim()) {
      alert("Ba mẹ vui lòng nhập chủ đề ở Bước 1 nhé!");
      setCurrentStep(1);
      return;
    }

    try {
      setIsGeneratingByTopic(true);
      const suggestions = await apiClient.suggestWordsByTopic(topic);
      setTopicSuggestions(suggestions);

      const draftWords: DraftWord[] = suggestions.map((suggestion, index) => ({
        id: `suggestion-${Date.now()}-${index}`,
        english: suggestion.english,
        vietnamese: suggestion.vietnamese,
        example: suggestion.example,
        imageUrl: "",
        imageSource: "ai",
        audioUrl: "",
        audioSource: "tts",
        _suggestionData: suggestion,
      }));

      setWords(draftWords);
    } catch (error) {
      alert("AI đang bận, ba mẹ thử lại sau nhé!");
    } finally {
      setIsGeneratingByTopic(false);
    }
  };

  // 2. Tạo 1 từ lẻ bằng AI (cho WordInputForm bên trong Modal)
  const handleGenerateAI = async (english: string) => {
    try {
      setIsGeneratingAI(true);
      const response = await apiClient.generatePreview(english);

      let imageBase64 = response.imageBase64;
      if (imageBase64 && !imageBase64.startsWith("data:")) {
        imageBase64 = `data:image/png;base64,${imageBase64}`;
      }

      return {
        vietnamese: response.vietnamese,
        example: response.example || "",
        imageBase64: imageBase64,
        audioUrl: getAbsoluteAudioUrl(response.audioUrl),
      };
    } finally {
      setIsGeneratingAI(false);
    }
  };

  // 3. Các thao tác CRUD
  const handleAddWord = (word: DraftWord) => {
    setWords([word, ...words]);
    setIsAddModalOpen(false); // Đóng modal sau khi thêm thành công
  };

  const handleDeleteWord = (wordId: string) => {
    setWords(words.filter((w) => w.id !== wordId));
  };

  const handleImageUpload = (wordId: string, file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target?.result as string;
      setWords((prev) =>
        prev.map((w) =>
          w.id === wordId
            ? {
                ...w,
                imageFile: file,
                imageBase64: base64,
                imageUrl: base64,
                imageSource: "upload",
              }
            : w
        )
      );
    };
    reader.readAsDataURL(file);
  };

  const handleSaveEdit = (updatedWord: DraftWord) => {
    setWords((prev) =>
      prev.map((w) => (w.id === updatedWord.id ? updatedWord : w))
    );
    setEditingWord(null);
  };

  // ===== HANDLER: STEP 3 (SAVE TO DB) =====
  const saveLesson = async () => {
    // ... (Giữ nguyên logic saveLesson của bạn) ...
    try {
      setIsSaving(true);
      setSaveError(null);

      const createSetDto: CreateVocabularySetDto = {
        title: lessonTitle,
        icon: selectedIcon,
        category: topic,
        description:
          description || `Bài học về ${topic} với ${words.length} từ vựng`,
        isPublic: false,
        words: [],
      };

      const createdSet = await apiClient.createSet(createSetDto);

      const topicWords = words.filter((w) => w._suggestionData);
      const manualWords = words.filter((w) => !w._suggestionData);

      if (topicWords.length > 0) {
        const suggestionsToCreate = topicWords.map((w) => w._suggestionData!);
        await apiClient.createWordsByTopic(createdSet.id, suggestionsToCreate);
      }

      if (manualWords.length > 0) {
        for (const word of manualWords) {
          let finalImageUrl = word.imageUrl;
          if (word.imageBase64 && word.imageSource === "ai") {
            finalImageUrl = word.imageBase64;
          } else if (word.imageFile && word.imageSource === "upload") {
            finalImageUrl = word.imageBase64 || "";
          }

          await apiClient.createWord({
            vocabularySetId: createdSet.id,
            english: word.english,
            vietnamese: word.vietnamese,
            example: word.example || undefined,
            imageUrl: finalImageUrl || "",
            imageType:
              word.imageSource === "upload"
                ? "UPLOAD"
                : word.imageSource === "ai"
                ? "AI_GENERATED"
                : "UPLOAD",
            audioUrl: word.audioUrl || "",
            audioType: word.audioSource === "recording" ? "RECORD" : "TTS",
          });
        }
      }

      router.push("/parent/library");
    } catch (err) {
      console.error(err);
      setSaveError(
        "Có lỗi xảy ra khi lưu bài học. Ba mẹ vui lòng kiểm tra kết nối mạng nhé!"
      );
    } finally {
      setIsSaving(false);
    }
  };

  // ===== RENDER =====
  return (
    <div className="font-parent max-w-6xl mx-auto pb-12 px-4 sm:px-6">
      {/* Header Navigation */}
      <div className="flex items-center gap-4 mb-8">
        <button
          onClick={() => {
            if (currentStep === 1) router.back();
            else setCurrentStep(currentStep - 1);
          }}
          className="group p-2 hover:bg-white rounded-xl border border-transparent hover:border-slate-200 transition-all shadow-sm hover:shadow-md"
        >
          <ArrowLeft className="w-6 h-6 text-slate-500 group-hover:text-slate-800" />
        </button>
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Tạo bài học mới</h1>
          <p className="text-slate-500 font-medium">
            {currentStep === 1 && "Bước 1: Thiết lập thông tin"}
            {currentStep === 2 && "Bước 2: Xây dựng nội dung"}
            {currentStep === 3 && "Bước 3: Hoàn tất"}
          </p>
        </div>
      </div>

      <div className="mb-10">
        <ProgressSteps currentStep={currentStep} />
      </div>

      {/* --- STEP 1: Basic Info --- */}
      {currentStep === 1 && (
        <BasicInfoStep
          lessonTitle={lessonTitle}
          setLessonTitle={setLessonTitle}
          selectedIcon={selectedIcon}
          setSelectedIcon={setSelectedIcon}
          description={description}
          setDescription={setDescription}
          topic={topic}
          setTopic={setTopic}
          onNext={() => setCurrentStep(2)}
          iconLibrary={ICON_LIBRARY}
        />
      )}

      {/* --- STEP 2: Add Words (REFACTORED UI) --- */}
      {currentStep === 2 && (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-5xl mx-auto min-h-[60vh] flex flex-col">
          {/* TOOLBAR HEADER */}
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <BookOpen className="w-6 h-6 text-indigo-600" />
                Danh sách từ vựng
                <span className="bg-slate-100 text-slate-600 text-xs font-bold px-2.5 py-1 rounded-full border border-slate-200">
                  {words.length}
                </span>
              </h2>
              <p className="text-sm text-slate-500 mt-1 pl-8">
                Chủ đề:{" "}
                <span className="font-semibold text-indigo-600">
                  {topic || "Chưa chọn"}
                </span>
              </p>
            </div>

            <div className="flex items-center gap-3">
              {/* Button AI Generate */}
              <button
                onClick={handleGenerateByTopic}
                disabled={isGeneratingByTopic || !topic}
                className="relative overflow-hidden group px-4 py-2.5 rounded-xl bg-purple-50 text-purple-700 font-bold text-sm hover:bg-purple-100 transition-all active:scale-95 border border-purple-100 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div className="relative z-10 flex items-center gap-2">
                  {isGeneratingByTopic ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Wand2 className="w-4 h-4" />
                  )}
                  {isGeneratingByTopic ? "Đang tạo..." : "AI Gợi ý tự động"}
                </div>
                {/* Hover Gradient */}
                <div className="absolute inset-0 bg-gradient-to-r from-purple-100/0 via-purple-200/50 to-purple-100/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
              </button>

              {/* Button Add Manual */}
              <button
                onClick={() => setIsAddModalOpen(true)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-white font-bold text-sm shadow-lg shadow-slate-900/20 hover:bg-slate-800 hover:-translate-y-0.5 transition-all active:scale-95"
              >
                <Plus className="w-5 h-5" />
                Thêm từ mới
              </button>
            </div>
          </div>

          {/* CONTENT AREA */}
          <div className="flex-1">
            {/* Loading AI State */}
            {isGeneratingByTopic && (
              <div className="flex flex-col items-center justify-center py-20 text-center space-y-6 bg-white/50 rounded-3xl border-2 border-dashed border-indigo-100">
                <div className="relative">
                  <div className="absolute inset-0 bg-purple-100 rounded-full animate-ping opacity-75"></div>
                  <div className="relative bg-white p-4 rounded-full shadow-lg border border-purple-100">
                    <Loader2 className="w-10 h-10 text-purple-600 animate-spin" />
                  </div>
                </div>
                <div className="space-y-2">
                  <p className="text-xl font-bold text-slate-800 animate-pulse">
                    AI đang làm phép... ✨
                  </p>
                  <p className="text-slate-500 max-w-xs mx-auto">
                    Đang tìm kiếm các từ vựng thú vị nhất về chủ đề{" "}
                    <span className="font-bold text-purple-600">"{topic}"</span>
                    .
                  </p>
                </div>
              </div>
            )}

            {/* Empty State */}
            {!isGeneratingByTopic && words.length === 0 && (
              <div className="flex flex-col items-center justify-center py-16 bg-slate-50/50 rounded-3xl border-2 border-dashed border-slate-200 text-center">
                <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-sm mb-4 border border-slate-100">
                  <BookOpen className="w-8 h-8 text-slate-300" />
                </div>
                <h3 className="text-lg font-bold text-slate-700">
                  Chưa có từ vựng nào
                </h3>
                <p className="text-slate-400 max-w-xs mx-auto mb-6 text-sm">
                  Hãy bắt đầu bằng cách nhờ AI gợi ý hoặc thêm từ vựng thủ công.
                </p>
                <button
                  onClick={() => setIsAddModalOpen(true)}
                  className="text-indigo-600 font-bold text-sm hover:underline hover:text-indigo-700 transition-colors"
                >
                  + Thêm ngay từ đầu tiên
                </button>
              </div>
            )}

            {/* Words List */}
            {!isGeneratingByTopic && words.length > 0 && (
              <div className="bg-white rounded-3xl border border-slate-200 shadow-xl shadow-slate-200/40 overflow-hidden">
                <div className="p-6 md:p-8 bg-slate-50/30 min-h-[300px]">
                  <WordsList
                    words={words}
                    onEdit={setEditingWord}
                    onDelete={handleDeleteWord}
                    onImageUpload={handleImageUpload}
                    isPreviewMode={topicSuggestions.length > 0}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Footer Navigation */}
          <div className="flex justify-between items-center pt-8 mt-8 border-t border-dashed border-slate-200">
            <button
              onClick={() => setCurrentStep(1)}
              className="px-6 py-3 rounded-2xl font-bold text-slate-500 hover:bg-white hover:text-slate-800 border border-transparent hover:border-slate-200 transition-all"
            >
              ← Quay lại
            </button>

            <button
              onClick={() => setCurrentStep(3)}
              disabled={words.length === 0}
              className="group relative px-10 py-4 bg-slate-900 text-white rounded-[1.2rem] font-bold text-lg overflow-hidden shadow-xl shadow-slate-900/20 hover:shadow-2xl hover:shadow-slate-900/40 hover:-translate-y-1 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:shadow-none"
            >
              <span className="relative z-10 flex items-center gap-3">
                Tiếp theo
                <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-[length:200%_auto] animate-gradient" />
            </button>
          </div>

          {/* ADD WORD MODAL */}
          {isAddModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <div
                className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm animate-in fade-in"
                onClick={() => setIsAddModalOpen(false)}
              />
              <div className="relative w-full max-w-2xl bg-white rounded-[2rem] shadow-2xl animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
                <div className="px-8 py-5 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center shrink-0 rounded-t-[2rem]">
                  <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                    <Keyboard className="w-5 h-5 text-indigo-600" />
                    Thêm từ mới
                  </h3>
                  <button
                    onClick={() => setIsAddModalOpen(false)}
                    className="p-2 bg-white rounded-full text-slate-400 hover:text-red-500 hover:bg-red-50 border border-slate-100 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="p-8 overflow-y-auto custom-scrollbar">
                  {/* Reuse WordInputForm here */}
                  <WordInputForm
                    onAddWord={handleAddWord}
                    onGenerateAI={handleGenerateAI}
                    isGeneratingAI={isGeneratingAI}
                    // Truyền thêm prop nếu cần để ẩn nút Hủy/Lưu mặc định của form nếu muốn custom footer
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* --- STEP 3: Review & Save --- */}
      {currentStep === 3 && (
        <ReviewStep
          lessonTitle={lessonTitle}
          selectedIcon={selectedIcon}
          description={description}
          category={topic}
          words={words}
          isSaving={isSaving}
          saveError={saveError}
          setSaveError={setSaveError}
          onBack={() => setCurrentStep(2)}
          onSave={saveLesson}
        />
      )}

      {/* Global Modals (Edit Existing Word) */}
      {editingWord && (
        <EditWordModal
          word={editingWord}
          onSave={handleSaveEdit}
          onClose={() => setEditingWord(null)}
        />
      )}
    </div>
  );
}
