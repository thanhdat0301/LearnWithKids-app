import { Toast } from "react-hot-toast";
import {
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Info,
  X,
} from "lucide-react";

type ToastType = "success" | "error" | "warning" | "info";

interface ToastOptions {
  title?: string;
  duration?: number;
}

// Cấu hình màu sắc và Icon cho từng loại
const toastConfig = {
  success: {
    icon: <CheckCircle2 className="w-6 h-6 text-emerald-500" />,
    borderColor: "border-emerald-500",
    bgColor: "bg-emerald-50",
    titleColor: "text-emerald-800",
  },
  error: {
    icon: <AlertCircle className="w-6 h-6 text-red-500" />,
    borderColor: "border-red-500",
    bgColor: "bg-red-50",
    titleColor: "text-red-800",
  },
  warning: {
    icon: <AlertTriangle className="w-6 h-6 text-amber-500" />,
    borderColor: "border-amber-500",
    bgColor: "bg-amber-50",
    titleColor: "text-amber-800",
  },
  info: {
    icon: <Info className="w-6 h-6 text-blue-500" />,
    borderColor: "border-blue-500",
    bgColor: "bg-blue-50",
    titleColor: "text-blue-800",
  },
};

export function showToast(
  type: ToastType,
  message: string,
  options?: ToastOptions
) {
  const config = toastConfig[type];
  const title = options?.title || getDefaultTitle(type);
  const duration = options?.duration ?? 4000;

  toast.custom(
    (t: Toast) => (
      <div
        className={`
          ${t.visible ? "animate-enter" : "animate-leave"}
          max-w-md w-full bg-white shadow-lg rounded-2xl pointer-events-auto flex ring-1 ring-black ring-opacity-5 overflow-hidden
          border-l-4 ${config.borderColor}
        `}
      >
        <div className="flex-1 w-0 p-4">
          <div className="flex items-start">
            {/* Icon Area */}
            <div className="flex-shrink-0 pt-0.5">{config.icon}</div>

            {/* Content Area */}
            <div className="ml-3 flex-1">
              <p className={`text-sm font-bold ${config.titleColor}`}>
                {title}
              </p>
              <p className="mt-1 text-sm text-slate-500 font-medium leading-relaxed">
                {message}
              </p>
            </div>
          </div>
        </div>

        {/* Close Button */}
        <div className="flex border-l border-slate-100">
          <button
            onClick={() => toast.dismiss(t.id)}
            className="w-full border border-transparent rounded-none rounded-r-lg p-4 flex items-center justify-center text-sm font-medium text-slate-400 hover:text-slate-600 hover:bg-slate-50 focus:outline-none transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
    ),
    { duration }
  );
}

// Helper: Tự sinh title nếu không truyền vào
function getDefaultTitle(type: ToastType) {
  switch (type) {
    case "success":
      return "Thành công!";
    case "error":
      return "Đã có lỗi xảy ra!";
    case "warning":
      return "Cảnh báo";
    case "info":
      return "Thông tin";
    default:
      return "Thông báo";
  }
}
