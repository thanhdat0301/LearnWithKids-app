"use client";

import { useState, useRef, useEffect } from "react";
import {
  X,
  Camera,
  ChevronDown,
  User,
  Calendar,
  Star,
  Baby,
  Check,
  Upload,
} from "lucide-react";
import StudentAvatar from "./student-avatar"; // Đảm bảo đường dẫn đúng
import imageCompression from "browser-image-compression";

interface ChildProfile {
  id: string;
  nickname: string; // Đổi name thành nickname cho khớp API
  avatar: string;
  yearOfBirth: number;
  level: number;
  gender: "MALE" | "FEMALE"; // Khớp với Enum của Backend
}

const GENDER_OPTIONS = [
  {
    value: "MALE",
    label: "Bé Trai",
    color: "bg-blue-500",
    ring: "ring-blue-200",
    bgLight: "bg-blue-50",
    icon: "👦",
  },
  {
    value: "FEMALE",
    label: "Bé Gái",
    color: "bg-pink-500",
    ring: "ring-pink-200",
    bgLight: "bg-pink-50",
    icon: "👧",
  },
] as const;

interface ChildFormModalProps {
  child: ChildProfile | null;
  avatarLibrary: string[];
  // Callback này sẽ nhận FormData để gửi lên API
  onSave: (formData: FormData) => void;
  onClose: () => void;
  isSubmitting?: boolean;
}

export function ChildFormModal({
  child,
  avatarLibrary,
  onSave,
  onClose,
  isSubmitting = false,
}: ChildFormModalProps) {
  // State lưu dữ liệu form
  const [formData, setFormData] = useState({
    nickname: child?.nickname || "",
    avatar: child?.avatar || avatarLibrary[0], // URL ảnh cũ, hoặc Emoji mặc định
    yearOfBirth: child?.yearOfBirth || new Date().getFullYear() - 5,
    level: child?.level || 1,
    gender: child?.gender || "FEMALE",
  });

  const [showAvatarPicker, setShowAvatarPicker] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // State lưu file thực tế user vừa chọn (để gửi lên server)
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // Logic Submit: Đóng gói FormData
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nickname.trim() || isSubmitting) return;

    const data = new FormData();
    data.append("nickname", formData.nickname);
    data.append("yearOfBirth", formData.yearOfBirth.toString());
    data.append("gender", formData.gender);
    data.append("level", formData.level.toString());

    // --- LOGIC QUAN TRỌNG NHẤT ---
    if (selectedFile) {
      try {
        // Cấu hình nén: Chỉ cần ảnh nhỏ làm avatar
        const options = {
          maxSizeMB: 0.2, // Giới hạn ảnh dưới 0.2MB (200KB)
          maxWidthOrHeight: 800, // Resize về kích thước hợp lý
          useWebWorker: true, // Chạy đa luồng để không đơ UI
        };

        // Thực hiện nén
        const compressedFile = await imageCompression(selectedFile, options);

        // Gửi file đã nén (nhẹ hơn file gốc 10-20 lần)
        data.append("avatar", compressedFile);
      } catch (error) {
        console.error("Lỗi nén ảnh:", error);
        data.append("avatar", selectedFile);
      }
    } else {
      data.append("avatar", formData.avatar);
    }

    onSave(data);
  };

  // Xử lý khi chọn file từ máy
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // 1. Tạo URL ảo (blob) để hiển thị preview ngay lập tức
      const previewUrl = URL.createObjectURL(file);

      // 2. Cập nhật state hiển thị
      setFormData({ ...formData, avatar: previewUrl });

      // 3. Lưu file gốc để tí nữa submit
      setSelectedFile(file);

      setShowAvatarPicker(false);
    }
  };

  // Xử lý khi chọn Emoji từ thư viện có sẵn
  const handleSelectEmoji = (emoji: string) => {
    setFormData({ ...formData, avatar: emoji });
    setSelectedFile(null); // Xoá file nếu user đổi ý chọn emoji
    setShowAvatarPicker(false);
  };

  // Helper check xem avatar hiện tại là Ảnh hay Text
  const isImageAvatar =
    formData.avatar.startsWith("http") || formData.avatar.startsWith("blob:");

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 15 }, (_, i) => currentYear - i - 2);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
        onClick={onClose}
      />

      <div
        className="relative w-full max-w-[420px] bg-white rounded-[2rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Background */}
        <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 shrink-0" />

        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 bg-black/20 hover:bg-black/30 text-white p-2 rounded-full backdrop-blur-md transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        <form
          onSubmit={handleSubmit}
          className="relative flex flex-col pt-10 h-full overflow-y-auto custom-scrollbar"
        >
          {/* --- AVATAR SECTION --- */}
          <div className="flex flex-col items-center z-10 px-6 shrink-0">
            <div className="relative group">
              <button
                type="button"
                onClick={() => setShowAvatarPicker(!showAvatarPicker)}
                className="w-32 h-32 bg-white rounded-full flex items-center justify-center shadow-xl border-[6px] border-white transition-transform hover:scale-105 active:scale-95 relative overflow-hidden"
              >
                {/* Sử dụng StudentAvatar để hiển thị đẹp cả URL lẫn Blob */}
                <div className="w-full h-full">
                  <StudentAvatar src={formData.avatar} alt="Avatar Preview" />
                </div>

                {/* Overlay Icon Camera */}
                <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Camera className="w-10 h-10 text-white drop-shadow-md" />
                </div>
              </button>

              {/* Icon Camera nhỏ bên ngoài */}
              <div className="absolute bottom-1 right-1 bg-white p-1.5 rounded-full shadow-md pointer-events-none">
                <div className="bg-indigo-100 p-1.5 rounded-full text-indigo-600">
                  <Camera className="w-4 h-4" />
                </div>
              </div>
            </div>

            <h2 className="mt-4 text-2xl font-bold text-slate-800">
              {child ? "Chỉnh Sửa Hồ Sơ" : "Thêm Bé Mới"}
            </h2>

            {/* Avatar Picker Dropdown */}
            <div
              className={`w-full transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] overflow-hidden ${
                showAvatarPicker
                  ? "max-h-[340px] mt-6 opacity-100 mb-2"
                  : "max-h-0 opacity-0"
              }`}
            >
              <div className="bg-slate-50 p-4 rounded-[1.5rem] border border-slate-100 shadow-inner">
                {/* Nút Upload File */}
                <div className="mb-4">
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageUpload}
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full py-3 bg-white border-2 border-dashed border-indigo-300 hover:border-indigo-500 hover:bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center gap-2 font-bold transition-all group"
                  >
                    <Upload className="w-5 h-5 group-hover:-translate-y-1 transition-transform" />
                    Tải ảnh của bé lên
                  </button>
                </div>

                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 text-center">
                  Hoặc chọn hình vui nhộn
                </div>

                {/* Grid Emojis */}
                <div className="grid grid-cols-4 gap-3 overflow-y-auto max-h-48 custom-scrollbar p-1">
                  {avatarLibrary.map((av, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectEmoji(av)}
                      className={`aspect-square flex items-center justify-center rounded-2xl hover:bg-white hover:shadow-lg transition-all text-4xl leading-none select-none ${
                        formData.avatar === av
                          ? "bg-white shadow-md ring-4 ring-indigo-200 scale-105 z-10"
                          : "grayscale-[0.3] hover:grayscale-0 hover:scale-110"
                      }`}
                    >
                      {av}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* --- FORM FIELDS --- */}
          <div className="px-8 py-6 space-y-6">
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider">
                <User className="w-3.5 h-3.5" /> Biệt danh của bé
              </label>
              <input
                type="text"
                value={formData.nickname}
                onChange={(e) =>
                  setFormData({ ...formData, nickname: e.target.value })
                }
                placeholder="Ví dụ: Siêu Nhân Bắp..."
                className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 rounded-2xl outline-none transition font-semibold text-slate-700 placeholder:text-slate-400"
              />
            </div>

            <div className="grid grid-cols-2 gap-5">
              {/* Giới tính */}
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider">
                  <Baby className="w-3.5 h-3.5" /> Giới tính
                </label>
                <div className="flex gap-2">
                  {GENDER_OPTIONS.map((option) => {
                    const isSelected = formData.gender === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() =>
                          setFormData({ ...formData, gender: option.value })
                        }
                        className={`flex-1 relative py-3 rounded-xl border-2 transition-all duration-200 flex flex-col items-center gap-1 ${
                          isSelected
                            ? `border-${option.color.replace("bg-", "")} ${
                                option.bgLight
                              } ${option.ring}`
                            : "border-transparent bg-slate-50 hover:bg-slate-100 text-slate-400"
                        }`}
                      >
                        <span className="text-2xl leading-none mb-1">
                          {option.icon}
                        </span>
                        {isSelected && (
                          <div
                            className={`absolute -top-2 -right-2 w-5 h-5 rounded-full ${option.color} flex items-center justify-center border-2 border-white shadow-sm`}
                          >
                            <Check className="w-3 h-3 text-white" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Năm sinh */}
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider">
                  <Calendar className="w-3.5 h-3.5" /> Năm sinh
                </label>
                <div className="relative group">
                  <select
                    value={formData.yearOfBirth}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        yearOfBirth: parseInt(e.target.value),
                      })
                    }
                    className="w-full px-4 py-3.5 bg-slate-50 border border-slate-100 hover:bg-white rounded-2xl appearance-none outline-none font-bold text-slate-700 cursor-pointer focus:ring-4 focus:ring-indigo-100 transition-all"
                  >
                    {years.map((year) => (
                      <option key={year} value={year}>
                        {year} ({currentYear - year} tuổi)
                      </option>
                    ))}
                  </select>
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 bg-white rounded-lg p-1 shadow-sm pointer-events-none text-slate-400 group-hover:text-indigo-500 transition-colors">
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </div>
              </div>
            </div>

            {/* Level Slider */}
            <div className="pt-2 space-y-3">
              <div className="flex justify-between items-end">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider">
                  <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />{" "}
                  Trình độ
                </label>
                <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">
                  Level {formData.level}
                </span>
              </div>

              <div className="relative h-10 flex items-center">
                <div className="absolute w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-indigo-400 to-purple-500 transition-all duration-300 rounded-full"
                    style={{ width: `${(formData.level / 10) * 100}%` }}
                  />
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={formData.level}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      level: parseInt(e.target.value),
                    })
                  }
                  className="absolute w-full h-full opacity-0 cursor-pointer z-10"
                />
                <div
                  className="absolute w-6 h-6 bg-white border-4 border-indigo-500 rounded-full shadow-lg pointer-events-none transition-all duration-300 flex items-center justify-center"
                  style={{
                    left: `calc(${(formData.level / 10) * 100}% - 12px)`,
                  }}
                >
                  <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full" />
                </div>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="p-6 pt-2 pb-8 flex gap-4 mt-auto z-10 bg-white">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3.5 text-sm font-bold text-slate-500 hover:text-slate-700 hover:bg-slate-50 rounded-2xl transition-all"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-[2] px-6 py-3.5 text-sm font-bold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 rounded-2xl transition-all shadow-lg shadow-indigo-200 hover:shadow-indigo-300 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Đang lưu...
                </>
              ) : child ? (
                "Cập nhật"
              ) : (
                "Hoàn tất"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
