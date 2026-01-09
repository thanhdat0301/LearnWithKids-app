"use client";
export default function SuccessModal({
  isOpen,
  onClose,
  message,
}: {
  isOpen: boolean;
  onClose: () => void;
  message: string;
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      {/* Lớp nền mờ */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Nội dung Modal */}
      <div className="relative bg-white rounded-[2.5rem] p-8 shadow-2xl max-w-sm w-full text-center border-b-8 border-gray-200 animate-in zoom-in duration-300">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <span className="text-5xl animate-bounce">✨</span>
        </div>

        <h3 className="text-2xl font-black text-gray-800 mb-2 uppercase">
          Thành công!
        </h3>
        <p className="text-gray-600 font-medium mb-8 leading-relaxed">
          {message}
        </p>

        <button
          onClick={onClose}
          className="w-full py-4 bg-green-500 hover:bg-green-600 text-white font-black rounded-2xl shadow-lg shadow-green-100 transition-all transform active:scale-95 uppercase tracking-wider"
        >
          Tuyệt vời!
        </button>
      </div>
    </div>
  );
}
