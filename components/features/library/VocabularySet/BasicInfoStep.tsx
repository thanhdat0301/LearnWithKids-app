// src/components/features/library/create/BasicInfoStep.tsx
import { useState, useRef, useEffect } from "react";
import {
  PenLine,
  Type,
  LayoutGrid,
  AlignLeft,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { IconPicker } from "../components/IconPicker";

interface BasicInfoStepProps {
  lessonTitle: string;
  setLessonTitle: (title: string) => void;
  selectedIcon: string;
  setSelectedIcon: (icon: string) => void;
  description: string;
  setDescription: (desc: string) => void;
  topic: string;
  setTopic: (topic: string) => void;
  onNext: () => void;
  iconLibrary: string[];
  hideNextButton?: boolean;
}

export function BasicInfoStep({
  lessonTitle,
  setLessonTitle,
  selectedIcon,
  setSelectedIcon,
  description,
  setDescription,
  topic,
  setTopic,
  onNext,
  iconLibrary,
  hideNextButton = false,
}: BasicInfoStepProps) {
  const [showIconPicker, setShowIconPicker] = useState(false);

  // Quản lý lỗi chi tiết cho từng trường
  const [errors, setErrors] = useState<{ title?: string; topic?: string }>({});

  const iconContainerRef = useRef<HTMLDivElement>(null);

  // Close popup logic when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        iconContainerRef.current &&
        !iconContainerRef.current.contains(event.target as Node)
      ) {
        setShowIconPicker(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelectIcon = (icon: string) => {
    setSelectedIcon(icon);
    setShowIconPicker(false);
  };

  const handleNext = () => {
    const newErrors: { title?: string; topic?: string } = {};
    let isValid = true;

    if (!lessonTitle.trim()) {
      newErrors.title = "Vui lòng đặt tên cho bài học";
      isValid = false;
    }

    if (!topic.trim()) {
      newErrors.topic = "Cần nhập chủ đề để AI hỗ trợ";
      isValid = false;
    }

    setErrors(newErrors);

    if (isValid) {
      onNext();
    }
  };

  // Helper để clear lỗi khi user bắt đầu gõ
  const handleInputChange = (
    field: "title" | "topic",
    value: string,
    setter: (val: string) => void
  ) => {
    setter(value);
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 w-full max-w-5xl mx-auto">
      {/* --- MAIN CARD --- */}
      <div className="bg-white p-5 md:p-10 rounded-3xl md:rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/50 relative">
        {/* Background Decorative */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50/50 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />

        <div className="flex flex-col md:flex-row gap-8 lg:gap-12 relative z-10">
          {/* --- LEFT COLUMN: ICON PICKER --- */}
          <div className="shrink-0 flex flex-col items-center md:items-start gap-3">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider pl-1">
              Biểu tượng
            </label>

            <div className="relative z-50" ref={iconContainerRef}>
              {/* TRIGGER BUTTON */}
              <button
                type="button"
                onClick={() => setShowIconPicker(!showIconPicker)}
                className={`
                  relative w-36 h-36 md:w-40 md:h-40 flex items-center justify-center 
                  bg-gradient-to-br from-white to-slate-50 
                  border-[3px] rounded-[2rem] md:rounded-[2.5rem] shadow-xl shadow-slate-200/60
                  transition-all duration-300 group cursor-pointer
                  active:scale-95
                  ${
                    showIconPicker
                      ? "border-indigo-500 ring-4 ring-indigo-500/10 scale-100"
                      : "border-slate-100 hover:border-indigo-300 hover:shadow-indigo-200"
                  }
                `}
              >
                <span className="text-[4.5rem] md:text-[5rem] leading-none transform group-hover:scale-110 transition-transform duration-300 filter drop-shadow-sm select-none">
                  {selectedIcon}
                </span>

                <div className="absolute -bottom-3 -right-3 bg-white p-2.5 rounded-full shadow-lg border border-slate-100 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors duration-300 z-10">
                  <PenLine className="w-5 h-5" />
                </div>
              </button>

              {/* POPUP CONTAINER */}
              <div
                className={`
                  absolute z-[60] bg-white rounded-2xl shadow-2xl shadow-indigo-900/15 border border-slate-100 transition-all duration-200
                  
                  /* MOBILE POSITION: Centered below button */
                  top-[110%] left-1/2 -translate-x-1/2 w-[320px] origin-top
                  
                  /* DESKTOP POSITION: Right side */
                  md:top-0 md:left-full md:ml-6 md:translate-x-0 md:w-[360px] md:origin-left

                  ${
                    showIconPicker
                      ? "opacity-100 visible scale-100"
                      : "opacity-0 invisible scale-95 pointer-events-none"
                  }
                `}
              >
                {/* Arrow (Desktop Only) */}
                <div className="hidden md:block absolute top-16 -left-2 w-4 h-4 bg-white border-b border-l border-slate-100 transform rotate-45" />

                <IconPicker
                  iconLibrary={iconLibrary}
                  selectedIcon={selectedIcon}
                  onSelectIcon={handleSelectIcon}
                  onClose={() => setShowIconPicker(false)}
                />
              </div>
            </div>

            <p className="text-xs text-slate-400 text-center md:text-left max-w-[140px]">
              Chọn biểu tượng đại diện
            </p>
          </div>

          {/* --- RIGHT COLUMN: FORM INPUTS --- */}
          <div className="flex-1 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* FIELD: LESSON TITLE */}
              <div className="space-y-2 group">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider group-focus-within:text-indigo-600 transition-colors">
                  <Type className="w-4 h-4" />
                  Tên bài học <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={lessonTitle}
                    onChange={(e) =>
                      handleInputChange("title", e.target.value, setLessonTitle)
                    }
                    placeholder="VD: Động vật hoang dã"
                    className={`
                      w-full px-5 py-4 bg-slate-50 border-2 rounded-2xl outline-none font-bold text-slate-700 placeholder:font-normal placeholder:text-slate-400
                      transition-all duration-300
                      ${
                        errors.title
                          ? "border-red-300 bg-red-50 focus:border-red-500 focus:ring-4 focus:ring-red-100"
                          : "border-transparent focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 hover:bg-slate-100"
                      }
                    `}
                  />
                </div>
                {errors.title && (
                  <p className="text-xs text-red-500 font-medium ml-2 animate-in slide-in-from-top-1">
                    {errors.title}
                  </p>
                )}
              </div>

              {/* FIELD: TOPIC */}
              <div className="space-y-2 group">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider group-focus-within:text-purple-600 transition-colors">
                  <LayoutGrid className="w-4 h-4" />
                  Chủ đề AI <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={topic}
                    onChange={(e) =>
                      handleInputChange("topic", e.target.value, setTopic)
                    }
                    placeholder="VD: Con vật, Hoa quả..."
                    className={`
                      w-full pl-5 pr-24 py-4 bg-slate-50 border-2 rounded-2xl outline-none font-medium text-slate-700 placeholder:font-normal placeholder:text-slate-400
                      transition-all duration-300
                      ${
                        errors.topic
                          ? "border-red-300 bg-red-50 focus:border-red-500 focus:ring-4 focus:ring-red-100"
                          : "border-transparent focus:bg-white focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10 hover:bg-slate-100"
                      }
                    `}
                  />
                  {/* AI Badge inside Input */}
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none select-none">
                    <span className="flex items-center gap-1 text-[10px] font-bold bg-purple-100 text-purple-600 px-2 py-1 rounded-lg border border-purple-200/50">
                      <Sparkles className="w-3 h-3" />
                      AI Support
                    </span>
                  </div>
                </div>
                {errors.topic && (
                  <p className="text-xs text-red-500 font-medium ml-2 animate-in slide-in-from-top-1">
                    {errors.topic}
                  </p>
                )}
              </div>
            </div>

            {/* FIELD: DESCRIPTION */}
            <div className="space-y-2 group">
              <label className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider group-focus-within:text-indigo-600 transition-colors">
                <AlignLeft className="w-4 h-4" />
                Mô tả ngắn
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Giới thiệu sơ qua về bài học này..."
                rows={3}
                className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent rounded-2xl focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 hover:bg-slate-100 outline-none transition-all resize-none text-slate-600 font-medium placeholder:text-slate-400"
              />
            </div>

            {/* HELPER TIP */}
            <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-4 rounded-xl border border-indigo-100/50 flex gap-3 items-start">
              <p className="text-sm text-slate-600 leading-relaxed">
                <span className="font-semibold text-indigo-700">Mẹo nhỏ:</span>{" "}
                Chủ đề càng cụ thể (ví dụ: "Động vật dưới biển"), AI sẽ gợi ý từ
                vựng càng chính xác!
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* --- FOOTER ACTION --- */}
      {!hideNextButton && (
        <div className="flex justify-end mt-8">
          <button
            onClick={handleNext}
            className="group relative px-8 py-4 bg-slate-900 text-white rounded-2xl font-bold text-lg overflow-hidden shadow-xl shadow-slate-900/20 hover:shadow-slate-900/30 hover:-translate-y-1 transition-all duration-300 active:translate-y-0 active:scale-95"
          >
            <span className="relative z-10 flex items-center gap-3">
              Tiếp theo
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </span>
            <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-[length:200%_auto] animate-gradient" />
          </button>
        </div>
      )}
    </div>
  );
}
