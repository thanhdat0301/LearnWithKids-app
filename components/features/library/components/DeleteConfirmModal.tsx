"use client";

import { Trash2, Loader2 } from "lucide-react";

interface DeleteConfirmModalProps {
  title: string;
  wordCount: number;
  isDeleting: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function DeleteConfirmModal({
  title,
  wordCount,
  isDeleting,
  onConfirm,
  onCancel,
}: DeleteConfirmModalProps) {
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 animate-in fade-in">
      <div className="bg-white rounded-2xl p-8 w-full max-w-md shadow-2xl animate-in zoom-in">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
            <Trash2 className="w-6 h-6 text-red-600" />
          </div>
          <h3 className="font-bold text-2xl text-gray-900">Xóa bài học?</h3>
        </div>

        <div className="mb-6 space-y-3">
          <p className="text-gray-600">
            Bạn có chắc chắn muốn xóa{" "}
            <span className="font-bold text-gray-900">&quot;{title}&quot;</span>
            ?
          </p>
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-700 text-sm font-semibold mb-1">
              ⚠️ Hành động này không thể hoàn tác!
            </p>
            <p className="text-red-600 text-sm">
              Tất cả {wordCount} từ trong bài học này sẽ bị xóa vĩnh viễn.
            </p>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={onCancel}
            disabled={isDeleting}
            className="flex-1 py-3 border-2 border-gray-300 rounded-xl hover:bg-gray-50 font-semibold disabled:opacity-50 transition"
          >
            Hủy
          </button>
          <button
            onClick={onConfirm}
            disabled={isDeleting}
            className="flex-1 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 font-semibold disabled:bg-gray-400 flex items-center justify-center gap-2 transition"
          >
            {isDeleting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Đang xóa...
              </>
            ) : (
              <>
                <Trash2 className="w-5 h-5" />
                Xóa bài học
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
