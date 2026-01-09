"use client";

import { useEffect } from "react";
import { CheckCircle, XCircle, AlertCircle, X } from "lucide-react";

export type NotificationType = "success" | "error" | "warning" | "info";

interface NotificationToastProps {
  type: NotificationType;
  title: string;
  message?: string;
  isOpen: boolean;
  onClose: () => void;
  autoClose?: boolean;
  duration?: number;
}

export default function NotificationToast({
  type,
  title,
  message,
  isOpen,
  onClose,
  autoClose = true,
  duration = 3000,
}: NotificationToastProps) {
  useEffect(() => {
    if (isOpen && autoClose) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [isOpen, autoClose, duration, onClose]);

  if (!isOpen) return null;

  const config = {
    success: {
      icon: CheckCircle,
      bgColor: "bg-green-50",
      borderColor: "border-green-500",
      textColor: "text-green-800",
      iconColor: "text-green-600",
    },
    error: {
      icon: XCircle,
      bgColor: "bg-red-50",
      borderColor: "border-red-500",
      textColor: "text-red-800",
      iconColor: "text-red-600",
    },
    warning: {
      icon: AlertCircle,
      bgColor: "bg-yellow-50",
      borderColor: "border-yellow-500",
      textColor: "text-yellow-800",
      iconColor: "text-yellow-600",
    },
    info: {
      icon: AlertCircle,
      bgColor: "bg-blue-50",
      borderColor: "border-blue-500",
      textColor: "text-blue-800",
      iconColor: "text-blue-600",
    },
  };

  const {
    icon: Icon,
    bgColor,
    borderColor,
    textColor,
    iconColor,
  } = config[type];

  return (
    <div className="fixed top-4 right-4 z-[100] animate-in slide-in-from-top-2">
      <div
        className={`${bgColor} ${borderColor} border-l-4 rounded-lg shadow-xl p-4 max-w-md flex items-start gap-3`}
      >
        <Icon className={`w-6 h-6 ${iconColor} flex-shrink-0 mt-0.5`} />
        <div className="flex-1">
          <h4 className={`font-bold ${textColor} text-base`}>{title}</h4>
          {message && (
            <p className={`${textColor} text-sm mt-1 opacity-90`}>{message}</p>
          )}
        </div>
        <button
          onClick={onClose}
          className={`${textColor} hover:opacity-70 transition flex-shrink-0`}
        >
          <X className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
