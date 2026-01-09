"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Lock,
  AlertCircle,
  Mail,
  KeyRound,
  ArrowLeft,
  RefreshCw,
  CheckCircle2,
} from "lucide-react";
import { apiClient } from "@/lib/api";

export function ForgotPasswordPage() {
  const router = useRouter();

  // States quản lý luồng
  const [step, setStep] = useState(1); // 1: Nhập email, 2: Nhập code & pass mới
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");

  // States quản lý UI
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<string[]>([]);

  // States quản lý đếm ngược
  const [timer, setTimer] = useState(0);

  // Xử lý đếm ngược
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timer]);

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    setFieldErrors([]);

    try {
      // GỌI API BE: forgotPassword
      await apiClient.forgotPassword(email);

      // Nếu thành công, chuyển sang bước nhập OTP
      setStep(2);
      setTimer(300); // 5 phút đếm ngược theo cấu trúc BE của bạn (5 * 60)
    } catch (err: any) {
      const statusCode = err.statusCode;
      if (statusCode === 404) {
        setError(
          "Hệ thống không tìm thấy email này. Ba mẹ kiểm tra lại nhé! ✨"
        );
      } else {
        setError("Có lỗi khi gửi mã. Ba mẹ thử lại sau ít phút nha! 🛠️");
      }
      setFieldErrors(["email"]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    setFieldErrors([]);

    // Kiểm tra độ dài mật khẩu mới tại FE
    if (newPassword.length < 6) {
      setError("Mật khẩu mới cần ít nhất 6 ký tự để bảo mật ba mẹ nhé! 🔑");
      setFieldErrors(["newPassword"]);
      setIsLoading(false);
      return;
    }

    try {
      // GỌI API BE: resetPassword
      // Lưu ý: 'code' ở FE chính là 'otp' mà BE yêu cầu
      await apiClient.resetPassword({
        email,
        otp: code,
        newPassword,
      });

      setSuccess(true);
      // Sau 3 giây tự động về trang login
      setTimeout(() => router.push("/login"), 3000);
    } catch (err: any) {
      const statusCode = err.statusCode;
      const message = err.message;

      if (message === "OTP đã hết hạn") {
        setError(
          "Mã OTP đã hết thời gian 5 phút rồi. Ba mẹ nhấn gửi lại mã nhé! ⏳"
        );
      } else if (statusCode === 400) {
        setError(
          "Mã OTP chưa chính xác rồi. Ba mẹ kiểm tra kỹ trong email nhé! 🔍"
        );
      } else {
        setError("Đã có lỗi xảy ra. Ba mẹ thử lại lần nữa xem sao! 🌈");
      }
      setFieldErrors(["code"]);
    } finally {
      setIsLoading(false);
    }
  };

  const getInputClass = (fieldName: string) => {
    const baseClass =
      "w-full pl-12 pr-4 py-4 bg-gray-50 border-2 rounded-2xl outline-none text-sm transition-all";
    return fieldErrors.includes(fieldName)
      ? `${baseClass} border-red-500 bg-red-50`
      : `${baseClass} border-transparent focus:border-blue-500 focus:bg-white`;
  };

  if (success) {
    return (
      <div className="min-h-screen w-full bg-blue-500 flex items-center justify-center p-4">
        <div className="bg-white p-12 rounded-[2.5rem] shadow-2xl text-center max-w-md animate-in zoom-in duration-300">
          <div className="w-20 h-20 bg-green-100 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 size={48} />
          </div>
          <h2 className="text-3xl font-bold text-gray-800 mb-4">
            Thành công rồi!
          </h2>
          <p className="text-gray-500 font-medium mb-8">
            Mật khẩu của ba mẹ đã được làm mới. Hệ thống sẽ đưa ba mẹ về trang
            đăng nhập ngay...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-blue-500 flex items-center justify-center p-4 md:p-8">
      <div className="flex w-full max-w-5xl bg-white rounded-[2.5rem] shadow-2xl overflow-hidden min-h-[600px]">
        {/* CỘT TRÁI - ILLUSTRATION */}
        <div className="relative hidden lg:flex lg:w-1/2 bg-gradient-to-br from-indigo-600 to-purple-700 items-center p-16 overflow-hidden">
          <div className="absolute top-10 left-10 animate-pulse">
            <KeyRound size={80} className="text-white opacity-20 rotate-12" />
          </div>
          <div className="relative z-10 text-white">
            <h1 className="text-5xl font-extrabold mb-6 leading-tight">
              Đừng lo lắng <br /> ba mẹ nhé!
            </h1>
            <p className="text-lg leading-relaxed opacity-90 max-w-sm font-medium">
              Chúng con sẽ giúp ba mẹ lấy lại chìa khóa để vào lớp học cùng bé
              ngay thôi.
            </p>
          </div>
        </div>

        {/* CỘT PHẢI - FORM */}
        <div className="flex-1 flex items-center justify-center p-8 md:p-14 bg-white">
          <div className="w-full max-w-md">
            <button
              onClick={() => (step === 2 ? setStep(1) : router.push("/login"))}
              className="flex items-center gap-2 text-gray-400 hover:text-blue-600 font-bold text-sm mb-8 transition-colors"
            >
              <ArrowLeft size={16} /> Quay lại
            </button>

            <div className="mb-8">
              <h2 className="text-3xl font-bold text-gray-800 mb-2">
                {step === 1 ? "Quên mật khẩu?" : "Xác nhận mã"}
              </h2>
              <p className="text-sm text-gray-500 font-medium">
                {step === 1
                  ? "Nhập email đã đăng ký để nhận mã khôi phục nhé ✨"
                  : `Chúng con đã gửi mã đến ${email}. Ba mẹ kiểm tra hộp thư nhé! 📩`}
              </p>
            </div>

            <form
              onSubmit={step === 1 ? handleSendCode : handleResetPassword}
              className="space-y-5"
            >
              {error && (
                <div className="flex items-center gap-2 p-4 bg-red-50 border border-red-100 rounded-2xl text-red-500 text-xs font-medium animate-shake">
                  <AlertCircle size={16} /> {error}
                </div>
              )}

              {/* BƯỚC 1: NHẬP EMAIL */}
              {step === 1 && (
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-400 ml-1 uppercase">
                    Địa chỉ Email
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-4 flex items-center text-gray-400 group-focus-within:text-blue-500 transition-colors">
                      <Mail size={18} />
                    </div>
                    <input
                      type="email"
                      placeholder="ba-me@email.com"
                      className={getInputClass("email")}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>
              )}

              {/* BƯỚC 2: NHẬP CODE & MẬT KHẨU MỚI */}
              {step === 2 && (
                <>
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-gray-400 ml-1 uppercase">
                      Mã xác nhận
                    </label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-4 flex items-center text-gray-400 group-focus-within:text-blue-500 transition-colors">
                        <KeyRound size={18} />
                      </div>
                      <input
                        type="text"
                        placeholder="Nhập mã xác nhận"
                        className={getInputClass("code")}
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-gray-400 ml-1 uppercase">
                      Mật khẩu mới
                    </label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-4 flex items-center text-gray-400 group-focus-within:text-blue-500 transition-colors">
                        <Lock size={18} />
                      </div>
                      <input
                        type="password"
                        placeholder="Tối thiểu 6 ký tự"
                        className={getInputClass("newPassword")}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="flex justify-center italic">
                    {timer > 0 ? (
                      <p className="text-xs text-gray-400 font-medium">
                        Gửi lại mã sau{" "}
                        <span className="text-blue-500 font-bold">
                          {timer}s
                        </span>
                      </p>
                    ) : (
                      <button
                        type="button"
                        onClick={handleSendCode}
                        className="text-xs text-blue-600 font-bold hover:underline flex items-center gap-1"
                      >
                        <RefreshCw size={12} /> Gửi lại mã ngay
                      </button>
                    )}
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold py-4 rounded-2xl shadow-xl shadow-blue-200 transition-all active:scale-[0.98] disabled:opacity-70"
              >
                {isLoading
                  ? "Đang xử lý..."
                  : step === 1
                  ? "Gửi mã xác nhận 🚀"
                  : "Đổi mật khẩu ngay 🔑"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
