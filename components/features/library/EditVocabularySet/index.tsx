"use client";

import { useState } from "react";
import {
  ArrowLeft,
  Loader2,
  AlertCircle,
  X,
  CheckCircle2,
  Settings,
  List,
  LayoutDashboard,
  Save,
} from "lucide-react";
import { useEditVocabulary } from "./useEditVocabulary";
import { LessonInfoForm } from "./LessonInfoForm";
import { WordsList } from "./WordsList";
import { AddWordModal } from "./AddWordModal";
import { EditWordModal } from "./EditWordModal";
import { DeleteConfirmModal } from "./DeleteConfirmModal";
import { ExistingWord } from "./types";

interface EditVocabularySetProps {
  setId: string;
}

export function EditVocabularySet({ setId }: EditVocabularySetProps) {
  const hook = useEditVocabulary(setId);

  // Tab State
  const [activeTab, setActiveTab] = useState<"info" | "words">("info");

  // Modal States
  const [showIconPicker, setShowIconPicker] = useState(false);
  const [showCategorySelector, setShowCategorySelector] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showAddWordModal, setShowAddWordModal] = useState(false);
  const [editingWord, setEditingWord] = useState<ExistingWord | null>(null);
  const [deletingWord, setDeletingWord] = useState<ExistingWord | null>(null);

  // Load words when switching to words tab
  const handleTabChange = (tab: "info" | "words") => {
    setActiveTab(tab);
    if (tab === "words" && hook.existingWords.length === 0) {
      hook.loadWords();
    }
  };

  const handleDeleteWord = async (wordId: number) => {
    const word = hook.existingWords.find((w) => w.id === wordId);
    if (word) {
      setDeletingWord(word);
    }
  };

  const confirmDeleteWord = async () => {
    if (deletingWord) {
      await hook.handleDeleteWord(deletingWord.id);
      setDeletingWord(null);
    }
  };

  const confirmDeleteLesson = async () => {
    await hook.handleDelete();
    setShowDeleteConfirm(false);
  };

  // --- LOADING STATE ---
  if (hook.isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50">
        <div className="bg-white p-4 rounded-full shadow-lg mb-4">
          <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
        </div>
        <span className="text-lg font-medium text-slate-600">
          Đang tải dữ liệu bài học...
        </span>
      </div>
    );
  }

  // --- ERROR STATE ---
  if (hook.error && !hook.title) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 text-center max-w-md w-full border border-red-100">
          <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8 text-red-500" />
          </div>
          <h3 className="text-xl font-bold text-slate-800 mb-2">
            Không thể tải bài học
          </h3>
          <p className="text-slate-500 mb-6">{hook.error}</p>
          <button
            onClick={() => hook.router.push("/parent/library")}
            className="w-full px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl transition"
          >
            Quay lại Thư viện
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50 font-parent pb-20">
      <div className="bg-white/80 backdrop-blur-md border-b border-slate-200 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => {
                if (hook.hasUnsavedChanges) {
                  if (
                    confirm(
                      "Bạn có thay đổi chưa lưu. Bạn có chắc chắn muốn thoát?"
                    )
                  ) {
                    hook.router.push("/parent/library");
                  }
                } else {
                  hook.router.push("/parent/library");
                }
              }}
              className="p-2 hover:bg-slate-100 rounded-xl transition text-slate-500 hover:text-slate-800"
              title="Quay lại"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="h-6 w-px bg-slate-200 hidden sm:block"></div>
            <span className="text-sm font-semibold text-slate-500 hidden sm:block">
              Chỉnh sửa bài học
            </span>
          </div>

          <div className="flex items-center gap-3">
            {hook.hasUnsavedChanges && (
              <div className="flex items-center gap-2 bg-amber-50 text-amber-600 px-3 py-1.5 rounded-full border border-amber-100 animate-in fade-in">
                <AlertCircle className="w-4 h-4" />
                <span className="text-xs font-bold">Chưa lưu</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-8">
        {/* 2. HERO HEADER (Title & Stats) */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 bg-white rounded-[2rem] shadow-sm border border-slate-200 flex items-center justify-center text-5xl shrink-0">
              {hook.icon || "📚"}
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-900 mb-1">
                {hook.title || "Tên bài học"}
              </h1>
              <div className="flex items-center gap-3 text-slate-500 text-sm font-medium">
                <span className="flex items-center gap-1.5 bg-white px-2 py-0.5 rounded-md border border-slate-200 shadow-sm">
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  {hook.category || "Chưa phân loại"}
                </span>
                <span>•</span>
                <span>{hook.existingWords.length} từ vựng</span>
              </div>
            </div>
          </div>
        </div>

        {/* 3. MESSAGES / NOTIFICATIONS */}
        <div className="space-y-4 mb-6">
          {hook.error && (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-start gap-3 animate-in slide-in-from-top-2">
              <div className="p-2 bg-white rounded-full shrink-0 text-red-500 shadow-sm">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div className="flex-1 py-1">
                <p className="text-red-800 font-bold text-sm">Đã xảy ra lỗi</p>
                <p className="text-red-600 text-sm mt-0.5">{hook.error}</p>
              </div>
              <button
                onClick={() => hook.setError(null)}
                className="p-1 hover:bg-red-100 rounded-lg text-red-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          )}

          {hook.successMessage && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-start gap-3 animate-in slide-in-from-top-2">
              <div className="p-2 bg-white rounded-full shrink-0 text-emerald-500 shadow-sm">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div className="flex-1 py-1">
                <p className="text-emerald-800 font-bold text-sm">Thành công</p>
                <p className="text-emerald-600 text-sm mt-0.5">
                  {hook.successMessage}
                </p>
              </div>
              <button
                onClick={() => hook.setSuccessMessage(null)}
                className="p-1 hover:bg-emerald-100 rounded-lg text-emerald-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>

        {/* 4. SEGMENTED CONTROL TABS */}
        <div className="mb-8">
          <div className="bg-slate-200/50 p-1 rounded-2xl inline-flex w-full md:w-auto overflow-hidden">
            <button
              onClick={() => handleTabChange("info")}
              className={`
                  flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-all duration-200 flex-1 md:flex-none
                  ${
                    activeTab === "info"
                      ? "bg-white text-slate-900 shadow-sm ring-1 ring-slate-200"
                      : "text-slate-500 hover:text-slate-700 hover:bg-slate-200/50"
                  }
                `}
            >
              <Settings className="w-4 h-4" />
              Thông tin chung
            </button>
            <button
              onClick={() => handleTabChange("words")}
              className={`
                  flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-all duration-200 flex-1 md:flex-none
                  ${
                    activeTab === "words"
                      ? "bg-white text-slate-900 shadow-sm ring-1 ring-slate-200"
                      : "text-slate-500 hover:text-slate-700 hover:bg-slate-200/50"
                  }
                `}
            >
              <List className="w-4 h-4" />
              Danh sách từ vựng
              <span
                className={`
                  text-[10px] px-2 py-0.5 rounded-full ml-1 transition-colors
                  ${
                    activeTab === "words"
                      ? "bg-indigo-100 text-indigo-700"
                      : "bg-slate-300 text-slate-600"
                  }
                `}
              >
                {hook.existingWords.length}
              </span>
            </button>
          </div>
        </div>

        {/* 5. TAB CONTENT */}
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          {activeTab === "info" && (
            <LessonInfoForm
              title={hook.title}
              setTitle={hook.setTitle}
              icon={hook.icon}
              setIcon={hook.setIcon}
              description={hook.description}
              setDescription={hook.setDescription}
              category={hook.category}
              setCategory={hook.setCategory}
              showIconPicker={showIconPicker}
              setShowIconPicker={setShowIconPicker}
              showCategorySelector={showCategorySelector}
              setShowCategorySelector={setShowCategorySelector}
              hasUnsavedChanges={hook.hasUnsavedChanges}
              isSaving={hook.isSaving}
              handleSave={hook.handleSave}
              setShowDeleteConfirm={setShowDeleteConfirm}
            />
          )}

          {activeTab === "words" && (
            <WordsList
              existingWords={hook.existingWords}
              isLoadingWords={hook.isLoadingWords}
              onEditWord={setEditingWord}
              onDeleteWord={handleDeleteWord}
              onAddNewWord={() => setShowAddWordModal(true)}
            />
          )}
        </div>
      </div>

      {/* --- MODALS --- */}
      <AddWordModal
        isOpen={showAddWordModal}
        onClose={() => setShowAddWordModal(false)}
        onAdd={hook.handleAddWord}
        vocabularySetId={parseInt(setId)}
      />

      <EditWordModal
        isOpen={!!editingWord}
        word={editingWord}
        onClose={() => setEditingWord(null)}
        onUpdate={hook.handleUpdateWord}
      />

      <DeleteConfirmModal
        isOpen={showDeleteConfirm}
        onConfirm={confirmDeleteLesson}
        onCancel={() => setShowDeleteConfirm(false)}
        itemName={hook.title}
        itemType="lesson"
      />

      <DeleteConfirmModal
        isOpen={!!deletingWord}
        onConfirm={confirmDeleteWord}
        onCancel={() => setDeletingWord(null)}
        itemName={deletingWord?.english || ""}
        itemType="word"
      />
    </div>
  );
}
