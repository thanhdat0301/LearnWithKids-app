// src/components/features/library/create/WordsList.tsx
import { DraftWord } from "@/lib/api";
import { WordCard } from "./WordCard";
import { BookOpen, AlertCircle } from "lucide-react";

interface WordsListProps {
  words: DraftWord[];
  onEdit: (word: DraftWord) => void;
  onDelete: (wordId: string) => void;
  onImageUpload: (wordId: string, file: File) => void;
  isPreviewMode?: boolean; // True nếu đang là danh sách gợi ý từ AI
  onCreateFromSuggestions?: () => void; // (Không dùng nữa nếu chuyển sang Step 3 để lưu)
  isCreating?: boolean;
}

export function WordsList({
  words,
  onEdit,
  onDelete,
  onImageUpload,
  isPreviewMode = false,
}: WordsListProps) {
  // Empty State (Giữ nguyên hoặc làm đẹp hơn chút)
  if (words.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4 border-2 border-dashed border-slate-200 rounded-[2.5rem] bg-slate-50/50">
        <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-sm mb-6">
          <BookOpen className="w-10 h-10 text-slate-300" />
        </div>
        <h3 className="text-xl font-bold text-slate-700 mb-2">
          Danh sách đang trống
        </h3>
        <p className="text-slate-500 text-center max-w-sm leading-relaxed">
          Hãy bắt đầu bằng cách thêm từ thủ công hoặc sử dụng AI để tạo danh
          sách từ vựng thú vị cho bé nhé!
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 1. Banner AI Preview (Nếu có) */}
      {isPreviewMode && (
        <div className="bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-100 rounded-[1.5rem] p-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-purple-200/20 rounded-full blur-2xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />

          <div className="flex gap-4 relative z-10">
            <div>
              <h3 className="text-lg font-bold text-purple-900 mb-1">
                AI đã tìm thấy {words.length} từ vựng!
              </h3>
              <p className="text-sm text-purple-700/80 leading-relaxed max-w-2xl">
                Đây là danh sách xem trước. Ba mẹ hãy lướt qua và{" "}
                <span className="font-bold">xóa những từ không phù hợp</span>{" "}
                bằng biểu tượng thùng rác. Sau khi ưng ý, hãy nhấn{" "}
                <span className="font-bold">Tiếp theo</span> để hoàn tất nhé.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 2. Header & Count */}
      <div className="flex items-center justify-between px-2">
        <div className="flex items-center gap-3">
          <h3 className="text-lg font-bold text-slate-800">
            {isPreviewMode ? "Kết quả gợi ý" : "Danh sách từ vựng"}
          </h3>
          <span className="bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-full text-xs font-extrabold border border-slate-200">
            {words.length}
          </span>
        </div>

        {/* Warning nhẹ nếu quá nhiều từ */}
        {words.length > 20 && (
          <div className="flex items-center gap-1.5 text-xs font-medium text-orange-500 bg-orange-50 px-3 py-1 rounded-full">
            <AlertCircle className="w-3.5 h-3.5" />
            Nên chia nhỏ bài học (&lt; 20 từ)
          </div>
        )}
      </div>

      {/* 3. Grid Card */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
        {words.map((word) => (
          <div
            key={word.id}
            className="group transform transition-all duration-300 hover:-translate-y-1"
          >
            <WordCard
              word={word}
              onEdit={onEdit}
              onDelete={onDelete}
              onImageUpload={onImageUpload}
              // Truyền thêm prop isPreviewMode vào WordCard nếu muốn ẩn nút Edit ảnh ở bước này (tùy chọn)
            />
          </div>
        ))}
      </div>

      {/* 4. Footer Hint */}
      {!isPreviewMode && (
        <p className="text-center text-xs text-slate-400 font-medium py-2">
          Mẹo: Nhấn vào biểu tượng bút chì để chỉnh sửa chi tiết từng từ
        </p>
      )}
    </div>
  );
}
