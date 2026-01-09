import { X } from "lucide-react";

interface ErrorAlertProps {
  message: string;
  onDismiss: () => void;
}

export function ErrorAlert({ message, onDismiss }: ErrorAlertProps) {
  return (
    <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4 mb-6 flex items-center gap-3">
      <p className="text-red-700 font-medium flex-1">{message}</p>
      <button
        onClick={onDismiss}
        className="p-1 hover:bg-red-100 rounded transition"
      >
        <X className="w-4 h-4 text-red-600" />
      </button>
    </div>
  );
}
