"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Lock,
  AlertCircle,
  Mail,
  BookOpen,
  Star,
  GraduationCap,
  Heart,
  Eye,
  EyeOff,
} from "lucide-react";
import { apiClient } from "@/lib/api";

export function RegisterPage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    pinCode: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [generalError, setGeneralError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showPinCode, setShowPinCode] = useState(false);

  // --- 1. TÍNH TOÁN TRẠNG THÁI HỢP LỆ CỦA FORM (Real-time) ---
  // Biến này sẽ tự động cập nhật true/false mỗi khi formData thay đổi
  const isFormValid = useMemo(() => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    return (
      formData.firstName.trim() !== "" &&
      formData.lastName.trim() !== "" &&
      formData.email.trim() !== "" &&
      emailRegex.test(formData.email) && // Email phải đúng định dạng
      formData.password.length >= 6 && // Mật khẩu đủ dài
      formData.confirmPassword === formData.password // Mật khẩu khớp nhau
    );
  }, [formData]);

  // --- 2. LOGIC VALIDATION HIỂN THỊ LỖI ---
  const validateField = (name: string, value: string) => {
    let errorMsg = "";

    switch (name) {
      case "firstName":
      case "lastName":
        if (!value.trim()) errorMsg = "Không được bỏ trống nha!";
        break;
      case "email":
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!value) errorMsg = "Ba mẹ chưa nhập email nè!";
        else if (!emailRegex.test(value))
          errorMsg = "Email không đúng định dạng (ví dụ: abc@gmail.com)";
        break;
      case "password":
        if (!value) errorMsg = "Ba mẹ chưa nhập mật khẩu!";
        else if (value.length < 6)
          errorMsg = "Mật khẩu cần ít nhất 6 ký tự nhé!";
        break;
      case "confirmPassword":
        if (!value) errorMsg = "Vui lòng nhập lại mật khẩu!";
        else if (value !== formData.password)
          errorMsg = "Mật khẩu chưa trùng khớp!";
        break;
      case "pinCode":
        if (!value) errorMsg = "Vui lòng nhập mã PIN!";
        else if (value.length < 6) errorMsg = "Mã PIN cần ít nhất 6 ký tự nhé!";
        break;
      default:
        break;
    }

    setErrors((prev) => ({ ...prev, [name]: errorMsg }));
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });

    // Xóa lỗi hiển thị ngay khi người dùng sửa lại
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    validateField(name, value);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid) return; // Chặn lần nữa cho chắc

    setGeneralError("");
    setIsLoading(true);

    try {
      await apiClient.register(formData);
      router.push("/select-profile");
    } catch (err: any) {
      const statusCode = err.statusCode || err.status;
      if (statusCode === 409) {
        setGeneralError(
          "Email này đã được đăng ký rồi. Ba mẹ thử đăng nhập nhé! ✨"
        );
        setErrors((prev) => ({ ...prev, email: "Email này đã tồn tại" }));
      } else {
        setGeneralError(
          "Có lỗi nhỏ xảy ra. Đừng nản lòng, chúng ta cùng thử lại nhé! 🌈"
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-blue-500 flex items-center justify-center p-4 md:p-8">
      <div className="flex w-full max-w-5xl bg-white rounded-[2.5rem] shadow-2xl overflow-hidden min-h-[700px]">
        {/* CỘT TRÁI - ILLUSTRATION (Giữ nguyên) */}
        <div className="relative hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-600 to-indigo-700 items-center p-16 overflow-hidden">
          <div className="absolute top-10 left-10 animate-bounce">
            <Heart size={48} className="text-red-300 opacity-40 rotate-12" />
          </div>
          <div className="absolute bottom-20 left-20 animate-pulse">
            <Star size={64} className="text-yellow-300 opacity-50" />
          </div>
          <div className="absolute top-20 right-10 animate-bounce delay-700">
            <BookOpen size={56} className="text-blue-200 opacity-40" />
          </div>
          <div className="absolute bottom-10 right-20 animate-pulse delay-500">
            <GraduationCap size={72} className="text-white opacity-30" />
          </div>
          <div className="relative z-10 text-white font-sans text-center lg:text-left">
            <div className="bg-white/20 w-fit px-4 py-1 rounded-full text-xs font-bold tracking-widest mb-6 backdrop-blur-md uppercase">
              Gia nhập cộng đồng học tập
            </div>
            <h1 className="text-5xl font-extrabold mb-6 leading-tight">
              Mở Ra <br /> <span className="text-yellow-300">Cánh Cửa</span>{" "}
              <br /> Tương Lai
            </h1>
            <p className="text-lg leading-relaxed opacity-90 max-w-sm font-medium italic">
              "Đăng ký hôm nay để cùng con bắt đầu chuyến phiêu lưu tri thức kỳ
              thú nhất!"
            </p>
          </div>
        </div>

        {/* CỘT PHẢI - FORM */}
        <div className="flex-1 flex items-center justify-center p-8 md:p-14 bg-white">
          <div className="w-full max-w-md">
            <div className="mb-6 text-center">
              <h2 className="text-4xl font-bold text-gray-800 mb-2">
                Đăng ký mới
              </h2>
              <p className="text-sm text-gray-500 font-medium">
                Tạo tài khoản ba mẹ để quản lý việc học của bé
              </p>
            </div>

            <form onSubmit={handleRegister} noValidate className="space-y-4">
              {generalError && (
                <div className="flex items-center gap-2 p-4 bg-red-50 border border-red-100 rounded-2xl text-red-500 text-xs font-medium animate-in fade-in zoom-in duration-300">
                  <AlertCircle size={16} /> {generalError}
                </div>
              )}

              {/* HỌ & TÊN */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-400 ml-1 uppercase">
                    Họ
                  </label>
                  <input
                    name="firstName"
                    type="text"
                    placeholder="Nguyễn"
                    className={`w-full px-4 py-3 border-2 rounded-2xl outline-none text-sm transition-all ${
                      errors.firstName
                        ? "bg-red-50 border-red-500 text-red-900"
                        : "bg-gray-50 border-transparent focus:border-blue-500 focus:bg-white"
                    }`}
                    value={formData.firstName}
                    onChange={handleChange}
                    onBlur={handleBlur}
                  />
                  {errors.firstName && (
                    <p className="text-red-500 text-xs ml-1">
                      {errors.firstName}
                    </p>
                  )}
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-400 ml-1 uppercase">
                    Tên
                  </label>
                  <input
                    name="lastName"
                    type="text"
                    placeholder="An"
                    className={`w-full px-4 py-3 border-2 rounded-2xl outline-none text-sm transition-all ${
                      errors.lastName
                        ? "bg-red-50 border-red-500 text-red-900"
                        : "bg-gray-50 border-transparent focus:border-blue-500 focus:bg-white"
                    }`}
                    value={formData.lastName}
                    onChange={handleChange}
                    onBlur={handleBlur}
                  />
                  {errors.lastName && (
                    <p className="text-red-500 text-xs ml-1">
                      {errors.lastName}
                    </p>
                  )}
                </div>
              </div>

              {/* EMAIL */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-gray-400 ml-1 uppercase">
                  Email
                </label>
                <div className="relative group">
                  <div
                    className={`absolute inset-y-0 left-4 flex items-center pointer-events-none ${
                      errors.email
                        ? "text-red-500"
                        : "text-gray-400 group-focus-within:text-blue-500"
                    }`}
                  >
                    <Mail size={18} />
                  </div>
                  <input
                    name="email"
                    type="email"
                    placeholder="ba-me@email.com"
                    className={`w-full pl-12 pr-4 py-4 border-2 rounded-2xl outline-none text-sm transition-all ${
                      errors.email
                        ? "bg-red-50 border-red-500 text-red-900 focus:bg-white"
                        : "bg-gray-50 border-transparent focus:border-blue-500 focus:bg-white"
                    }`}
                    value={formData.email}
                    onChange={handleChange}
                    onBlur={handleBlur}
                  />
                </div>
                {errors.email && (
                  <p className="text-red-500 text-xs ml-1 animate-pulse">
                    {errors.email}
                  </p>
                )}
              </div>

              {/* MẬT KHẨU */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-gray-400 ml-1 uppercase">
                  Mật khẩu
                </label>
                <div className="relative group">
                  <div
                    className={`absolute inset-y-0 left-4 flex items-center pointer-events-none ${
                      errors.password
                        ? "text-red-500"
                        : "text-gray-400 group-focus-within:text-blue-500"
                    }`}
                  >
                    <Lock size={18} />
                  </div>
                  <input
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Tối thiểu 6 ký tự"
                    className={`w-full pl-12 pr-12 py-4 border-2 rounded-2xl outline-none text-sm transition-all ${
                      errors.password
                        ? "bg-red-50 border-red-500 text-red-900 focus:bg-white"
                        : "bg-gray-50 border-transparent focus:border-blue-500 focus:bg-white"
                    }`}
                    value={formData.password}
                    onChange={handleChange}
                    onBlur={handleBlur}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-4 flex items-center text-gray-400 hover:text-blue-600 transition-colors"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-red-500 text-xs ml-1">{errors.password}</p>
                )}
              </div>

              {/* XÁC NHẬN MẬT KHẨU */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-gray-400 ml-1 uppercase">
                  Nhập lại mật khẩu
                </label>
                <div className="relative group">
                  <div
                    className={`absolute inset-y-0 left-4 flex items-center pointer-events-none ${
                      errors.confirmPassword
                        ? "text-red-500"
                        : "text-gray-400 group-focus-within:text-blue-500"
                    }`}
                  >
                    <Lock size={18} />
                  </div>
                  <input
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Xác nhận mật khẩu"
                    className={`w-full pl-12 pr-4 py-4 border-2 rounded-2xl outline-none text-sm transition-all ${
                      errors.confirmPassword
                        ? "bg-red-50 border-red-500 text-red-900 focus:bg-white"
                        : "bg-gray-50 border-transparent focus:border-blue-500 focus:bg-white"
                    }`}
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    onBlur={handleBlur}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute inset-y-0 right-4 flex items-center text-gray-400 hover:text-blue-600 transition-colors"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="text-red-500 text-xs ml-1">
                    {errors.confirmPassword}
                  </p>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-gray-400 ml-1 uppercase">
                  Nhập mã pin
                </label>
                <div className="relative group">
                  <div
                    className={`absolute inset-y-0 left-4 flex items-center pointer-events-none ${
                      errors.pinCode
                        ? "text-red-500"
                        : "text-gray-400 group-focus-within:text-blue-500"
                    }`}
                  >
                    <Lock size={18} />
                  </div>
                  <input
                    name="pinCode"
                    type={showPinCode ? "text" : "password"}
                    placeholder="Nhập mã pin"
                    maxLength={6}
                    className={`w-full pl-12 pr-4 py-4 border-2 rounded-2xl outline-none text-sm transition-all ${
                      errors.pinCode
                        ? "bg-red-50 border-red-500 text-red-900 focus:bg-white"
                        : "bg-gray-50 border-transparent focus:border-blue-500 focus:bg-white"
                    }`}
                    value={formData.pinCode}
                    onChange={handleChange}
                    onBlur={handleBlur}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPinCode(!showPinCode)}
                    className="absolute inset-y-0 right-4 flex items-center text-gray-400 hover:text-blue-600 transition-colors"
                  >
                    {showPinCode ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {errors.pinCode && (
                  <p className="text-red-500 text-xs ml-1">{errors.pinCode}</p>
                )}
              </div>

              {/* --- NÚT SUBMIT ĐÃ ĐƯỢC NÂNG CẤP --- */}
              <div className="pt-2">
                <button
                  type="submit"
                  // Disable nếu Form KHÔNG hợp lệ hoặc Đang loading
                  disabled={!isFormValid || isLoading}
                  // Đổi class dựa trên trạng thái disable
                  className={`w-full font-bold py-4 rounded-2xl shadow-xl transition-all flex justify-center items-center gap-2
                    ${
                      !isFormValid || isLoading
                        ? "bg-gray-300 text-gray-500 cursor-not-allowed shadow-none" // Style khi bị khóa
                        : "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-blue-200 active:scale-[0.98]" // Style khi được bấm
                    }
                  `}
                >
                  {isLoading
                    ? "Đang tạo tài khoản..."
                    : "Bắt đầu hành trình cùng bé 🚀"}
                </button>
              </div>
            </form>

            <div className="mt-8 text-center">
              <p className="text-sm text-gray-500 font-medium">
                Đã có tài khoản rồi?{" "}
                <a
                  href="/login"
                  className="text-blue-600 font-extrabold hover:underline"
                >
                  Đăng nhập ngay
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
