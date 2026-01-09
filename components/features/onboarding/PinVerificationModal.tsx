import { apiClient } from "@/lib/api";
import React, { useState, useRef, useEffect } from "react";

interface PinVerificationModalProps {
  isOpen: boolean;
  onSuccess: () => void;
  onClose: () => void;
  pinLength?: number; // Cho phép cấu hình độ dài PIN (mặc định 6)
}

export const PinVerificationModal: React.FC<PinVerificationModalProps> = ({
  isOpen,
  onSuccess,
  onClose,
  pinLength = 6, // Chuẩn bảo mật hiện nay thường là 6 số
}) => {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [lockUntil, setLockUntil] = useState<Date | null>(null);
  const [countdown, setCountdown] = useState<string>("");
  const [remainingAttempts, setRemainingAttempts] = useState<number | null>(
    null
  );
  const [shake, setShake] = useState(false); // State để kích hoạt animation rung

  const inputRef = useRef<HTMLInputElement>(null);

  // Reset state khi mở modal
  useEffect(() => {
    if (isOpen) {
      setPin("");
      setError("");
      setRemainingAttempts(null);
      setIsLocked(false);
      setShake(false);
      setTimeout(() => inputRef.current?.focus(), 100); // Tăng delay xíu cho mượt
    }
  }, [isOpen]);

  // Logic Countdown
  useEffect(() => {
    if (!isLocked || !lockUntil) return;
    const interval = setInterval(() => {
      const diff = lockUntil.getTime() - new Date().getTime();
      if (diff <= 0) {
        setIsLocked(false);
        setLockUntil(null);
        setCountdown("");
        setError("");
        inputRef.current?.focus();
        clearInterval(interval);
      } else {
        const minutes = Math.floor(diff / 60000);
        const seconds = Math.floor((diff % 60000) / 1000);
        setCountdown(`${minutes}:${seconds.toString().padStart(2, "0")}`);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [isLocked, lockUntil]);

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 500);
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (isLocked || isVerifying) return;

    if (pin.length < pinLength) {
      triggerShake();
      return;
    }

    setIsVerifying(true);
    setError("");

    try {
      const result = await apiClient.verifyPin(pin);

      if (result.success) {
        onSuccess();
      } else {
        triggerShake(); // Rung khi sai pass
        setError(result.message || "Mã PIN không chính xác.");
        if (result.isLocked && result.lockUntil) {
          setIsLocked(true);
          setLockUntil(result.lockUntil);
          setRemainingAttempts(null);
          setPin("");
        } else {
          setRemainingAttempts(result.remainingAttempts ?? null);
          setPin("");
          inputRef.current?.focus();
        }
      }
    } catch (err) {
      setError("Lỗi kết nối. Vui lòng thử lại.");
      console.error(err);
    } finally {
      setIsVerifying(false);
    }
  };

  // Tự động submit khi nhập đủ số
  useEffect(() => {
    if (pin.length === pinLength) {
      handleSubmit();
    }
  }, [pin]);

  const handlePinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, pinLength);
    setPin(value);
    if (error) setError("");
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      {/* Backdrop with Blur */}
      <div
        className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Content */}
      <div
        className={`relative w-full max-w-md transform overflow-hidden rounded-2xl bg-white p-8 text-left shadow-2xl transition-all ${
          shake ? "animate-shake" : ""
        }`}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
        >
          <svg
            className="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>

        {/* Header Icon */}
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-blue-600">
          <svg
            className="h-8 w-8"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
            />
          </svg>
        </div>

        <div className="text-center">
          <h3 className="text-xl font-bold leading-6 text-gray-900">
            Xác thực bảo mật
          </h3>
          <p className="mt-2 text-sm text-gray-500">
            Vui lòng nhập mã PIN {pinLength} số của bạn để tiếp tục truy cập.
          </p>
        </div>

        <div className="mt-8">
          <form onSubmit={handleSubmit}>
            {/* PIN Input Wrapper */}
            <div
              className="relative mb-6 group cursor-text"
              onClick={() => inputRef.current?.focus()}
            >
              {/* Invisible Input (Ghost Input) */}
              <input
                ref={inputRef}
                type="password" // Dùng tel hoặc text thay vì password để tránh trình duyệt gợi ý save pass quá mạnh bạo
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={pinLength}
                value={pin}
                onChange={handlePinChange}
                disabled={isLocked || isVerifying}
                className="absolute inset-0 z-10 h-full w-full opacity-0 cursor-pointer"
              />

              {/* Visual Boxes */}
              <div className="flex justify-center gap-3">
                {Array.from({ length: pinLength }).map((_, index) => {
                  const hasValue = index < pin.length;
                  const isFocused = index === pin.length; // Box hiện tại đang chờ nhập
                  return (
                    <div
                      key={index}
                      className={`
                        flex h-12 w-12 items-center justify-center rounded-xl border-2 transition-all duration-200
                        text-2xl font-bold sm:h-14 sm:w-14
                        ${
                          hasValue
                            ? "border-blue-500 bg-blue-50 text-blue-600" // Đã nhập
                            : "border-gray-200 bg-white text-gray-400" // Chưa nhập
                        }
                        ${
                          !isLocked && !hasValue && isFocused
                            ? "border-blue-400 ring-4 ring-blue-100/50 scale-105"
                            : ""
                        }
                        ${
                          error
                            ? "!border-red-300 !bg-red-50 !text-red-500"
                            : ""
                        }
                        ${
                          isLocked
                            ? "bg-gray-100 opacity-50 cursor-not-allowed"
                            : ""
                        }
                      `}
                    >
                      {hasValue ? "•" : ""}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Error & Info Messages */}
            <div className="min-h-[24px] text-center mb-6">
              {isVerifying && (
                <span className="inline-flex items-center text-sm font-medium text-blue-600 animate-pulse">
                  Đang kiểm tra...
                </span>
              )}

              {!isVerifying && error && (
                <p className="text-sm font-medium text-red-500 animate-in fade-in slide-in-from-bottom-1">
                  {error}
                </p>
              )}

              {!isVerifying &&
                !error &&
                remainingAttempts !== null &&
                remainingAttempts > 0 && (
                  <p className="text-sm text-orange-600 font-medium">
                    Còn lại {remainingAttempts} lần thử
                  </p>
                )}

              {isLocked && countdown && (
                <div className="rounded-lg bg-red-50 p-3 text-red-800 border border-red-100">
                  <p className="text-sm font-bold flex items-center justify-center gap-2">
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    Tạm khóa trong {countdown}
                  </p>
                </div>
              )}
            </div>

            {/* Không cần nút Submit nếu tự động submit, nhưng giữ nút Cancel để thoát */}
            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={onClose}
                className="text-sm text-gray-500 hover:text-gray-700 font-medium px-4 py-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                Hủy bỏ
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* CSS Animation cho hiệu ứng Rung */}
      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-8px); }
          75% { transform: translateX(8px); }
        }
        .animate-shake {
          animation: shake 0.3s ease-in-out;
        }
      `}</style>
    </div>
  );
};
