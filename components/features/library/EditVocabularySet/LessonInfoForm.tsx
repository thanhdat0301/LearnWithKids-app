import {
  Trash2,
  Loader2,
  Save,
  PenLine,
  Type,
  LayoutGrid,
  AlignLeft,
} from "lucide-react";
import { IconPicker } from "../components/IconPicker";
import { ICON_LIBRARY } from "./types";
import { useRef, useEffect } from "react";

interface LessonInfoFormProps {
  title: string;
  setTitle: (v: string) => void;
  icon: string;
  setIcon: (v: string) => void;
  description: string;
  setDescription: (v: string) => void;
  category: string; // Đây giờ là text input (Topic)
  setCategory: (v: string) => void;

  // Icon Picker props
  showIconPicker: boolean;
  setShowIconPicker: (v: boolean) => void;

  // State quản lý lưu/xóa
  hasUnsavedChanges: boolean;
  isSaving: boolean;
  handleSave: () => void;
  setShowDeleteConfirm: (v: boolean) => void;
}

export function LessonInfoForm(props: LessonInfoFormProps) {
  const {
    title,
    setTitle,
    icon,
    setIcon,
    description,
    setDescription,
    category,
    setCategory,
    showIconPicker,
    setShowIconPicker,
    hasUnsavedChanges,
    isSaving,
    handleSave,
    setShowDeleteConfirm,
  } = props;

  const iconRef = useRef<HTMLDivElement>(null);

  // Xử lý click outside cho Icon Picker
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (iconRef.current && !iconRef.current.contains(event.target as Node)) {
        setShowIconPicker(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [setShowIconPicker]);

  return (
    <div className="bg-white rounded-[2rem] border border-slate-200 shadow-xl shadow-slate-200/50 overflow-hidden">
      {/* Header */}
      <div className="px-8 py-6 border-b border-slate-100 bg-slate-50/50">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <span className="w-2 h-6 bg-indigo-500 rounded-full" />
          Thông tin bài học
        </h2>
      </div>

      <div className="p-8">
        <div className="flex flex-col lg:flex-row gap-10">
          {/* --- LEFT COL: ICON PICKER --- */}
          <div className="shrink-0 flex flex-col items-center lg:items-start gap-4">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider pl-1">
              Biểu tượng
            </label>

            <div className="relative z-20" ref={iconRef}>
              <button
                onClick={() => setShowIconPicker(!showIconPicker)}
                className={`
                  relative w-36 h-36 flex items-center justify-center 
                  bg-indigo-50 border-2 border-indigo-100 rounded-[2rem]
                  hover:border-indigo-400 hover:shadow-lg hover:shadow-indigo-500/20 hover:-translate-y-1
                  transition-all duration-300 overflow-hidden group
                  ${
                    showIconPicker
                      ? "ring-4 ring-indigo-100 border-indigo-500"
                      : ""
                  }
                `}
              >
                <span className="text-7xl group-hover:scale-110 transition-transform duration-300 select-none">
                  {icon}
                </span>

                {/* Edit Overlay */}
                <div className="absolute inset-0 bg-slate-900/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[1px]">
                  <div className="bg-white p-2 rounded-full shadow-sm text-indigo-600">
                    <PenLine className="w-6 h-6" />
                  </div>
                </div>
              </button>

              <p className="text-[11px] text-slate-400 text-center mt-3 max-w-[140px]">
                Nhấn vào hình để thay đổi biểu tượng
              </p>

              {/* Picker Dropdown */}
              {showIconPicker && (
                <div className="absolute top-0 left-full ml-4 w-[340px] z-50 animate-in fade-in zoom-in-95 duration-200 origin-top-left">
                  <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 p-1 relative">
                    <div className="absolute top-10 -left-2 w-4 h-4 bg-white border-b border-l border-slate-200 transform rotate-45" />
                    <IconPicker
                      iconLibrary={ICON_LIBRARY}
                      selectedIcon={icon}
                      onSelectIcon={(newIcon) => {
                        setIcon(newIcon);
                        setShowIconPicker(false);
                      }}
                      onClose={() => setShowIconPicker(false)}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* --- RIGHT COL: FORM INPUTS --- */}
          <div className="flex-1 space-y-6 max-w-2xl">
            {/* 1. Title Input */}
            <div className="space-y-2 group">
              <label className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider group-focus-within:text-indigo-600 transition-colors">
                <Type className="w-4 h-4" />
                Tiêu đề bài học <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent rounded-2xl outline-none font-bold text-slate-800 text-lg placeholder:text-slate-400 placeholder:font-normal focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all duration-200"
                placeholder="VD: Động vật nông trại"
              />
            </div>

            {/* 2. Topic/Category Input (ĐÃ SỬA: Chuyển thành Input Text) */}
            <div className="space-y-2 group">
              <label className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider group-focus-within:text-purple-600 transition-colors">
                <LayoutGrid className="w-4 h-4" />
                Chủ đề / Danh mục
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full pl-5 pr-12 py-4 bg-purple-50/50 border-2 border-transparent rounded-2xl outline-none font-medium text-slate-800 text-lg placeholder:text-slate-400 placeholder:font-normal focus:bg-white focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10 transition-all duration-200"
                  placeholder="VD: Con vật, Hoa quả, Gia đình..."
                />
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none"></div>
              </div>
            </div>

            {/* 3. Description Input */}
            <div className="space-y-2 group">
              <label className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider group-focus-within:text-indigo-600 transition-colors">
                <AlignLeft className="w-4 h-4" />
                Mô tả
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent rounded-2xl outline-none text-slate-700 font-medium placeholder:text-slate-400 placeholder:font-normal focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all duration-200 resize-none"
                rows={4}
                placeholder="Nhập mô tả ngắn gọn về bài học này..."
              />
            </div>
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="px-8 py-6 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
        <button
          onClick={() => setShowDeleteConfirm(true)}
          className="flex items-center gap-2 px-5 py-2.5 text-slate-500 font-semibold rounded-xl hover:bg-red-50 hover:text-red-600 transition-all duration-200 group"
        >
          <Trash2 className="w-5 h-5 group-hover:scale-110 transition-transform" />
          <span className="group-hover:underline decoration-2 underline-offset-4">
            Xóa bài học
          </span>
        </button>

        <div className="flex items-center gap-4">
          {hasUnsavedChanges && (
            <span className="text-sm font-medium text-amber-600 bg-amber-50 px-3 py-1 rounded-full animate-pulse">
              Chưa lưu thay đổi
            </span>
          )}

          <button
            onClick={handleSave}
            disabled={isSaving || !hasUnsavedChanges}
            className={`
              relative px-8 py-3.5 rounded-xl font-bold text-white shadow-lg 
              flex items-center gap-2 transition-all duration-300
              ${
                isSaving || !hasUnsavedChanges
                  ? "bg-slate-300 shadow-none cursor-not-allowed opacity-70"
                  : "bg-slate-900 hover:bg-indigo-600 hover:-translate-y-1 hover:shadow-indigo-500/30 active:translate-y-0"
              }
            `}
          >
            {isSaving ? (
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
