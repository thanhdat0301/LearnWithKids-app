import { AlertCircle, Loader2 } from "lucide-react";

interface DeleteConfirmModalProps {
  isOpen: boolean;
  onConfirm: () => Promise<void>;
  onCancel: () => void;
  itemName: string;
  itemType: "word" | "lesson";
  isDeleting?: boolean;
}

export function DeleteConfirmModal(props: DeleteConfirmModalProps) {
  const {
    isOpen,
    onConfirm,
    onCancel,
    itemName,
    itemType,
    isDeleting = false,
  } = props;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl max-w-md w-full p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 bg-red-100 rounded-full">
            <AlertCircle className="w-6 h-6 text-red-600" />
          </div>
          <h3 className="text-xl font-bold text-gray-800">
            Xóa {itemType === "word" ? "từ" : "bài học"}?
          </h3>
        </div>
        <p className="text-gray-600 mb-6">
          Bạn có chắc chắn muốn xóa {itemType === "word" ? "từ" : "bài học"}{" "}
          <span className="font-bold">&quot;{itemName}&quot;</span> không? Hành
          động này không thể hoàn tác.
        </p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            disabled={isDeleting}
            className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 font-semibold rounded-lg hover:bg-gray-200 transition disabled:opacity-50"
          >
            Hủy
          </button>
          <button
            onClick={onConfirm}
            disabled={isDeleting}
            className="flex-1 px-6 py-3 bg-red-600 text-white font-bold rounded-lg hover:bg-red-700 transition disabled:opacity-50"
          >
            {isDeleting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin inline mr-2" />
                Đang xóa...
              </>
            ) : (
              "Xóa"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
