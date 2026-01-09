"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Lock,
  AlertCircle,
  User,
  GraduationCap,
  Star,
  Trophy,
  BookOpen,
  Eye, // Icon Mắt mở
  EyeOff, // Icon Mắt nhắm
} from "lucide-react";
import { apiClient } from "@/lib/api";

export function LoginPage() {
  const router = useRouter();
  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  // 1. Dùng object để quản lý dữ liệu form gọn gàng hơn
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  // 2. Quản lý lỗi từng trường
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [isLoading, setIsLoading] = useState(false);
  const [generalError, setGeneralError] = useState(""); // Lỗi chung từ API
  const [showPassword, setShowPassword] = useState(false);

  // --- 3. TÍNH TOÁN TRẠNG THÁI HỢP LỆ (Real-time) ---
  const isFormValid = useMemo(() => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    return (
      formData.email.trim() !== "" &&
      emailRegex.test(formData.email) && // Email phải chuẩn
      formData.password.trim() !== "" // Mật khẩu không được rỗng
    );
  }, [formData]);

  // --- 4. LOGIC VALIDATION CHI TIẾT ---
  const validateField = (name: string, value: string) => {
    let errorMsg = "";

    switch (name) {
      case "email":
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!value) errorMsg = "Ba mẹ chưa nhập email nè!";
        else if (!emailRegex.test(value))
          errorMsg = "Email không đúng định dạng (ví dụ: abc@gmail.com)";
        break;
      case "password":
        if (!value) errorMsg = "Ba mẹ chưa nhập mật khẩu!";
        break;
      default:
        break;
    }

    setErrors((prev) => ({ ...prev, [name]: errorMsg }));
  };

  // Xử lý khi người dùng nhập liệu
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });

    // Xóa lỗi ngay khi người dùng bắt đầu sửa
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  // Xử lý khi người dùng rời khỏi ô input (Blur)
  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    validateField(name, value);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid) return; // Chặn nếu form chưa chuẩn

    setIsLoading(true);
    setGeneralError("");

    try {
      await apiClient.login({
        email: formData.email,
        password: formData.password,
      });
      router.push("/select-profile");
    } catch (err: any) {
      console.log("Lỗi đăng nhập:", err);
      const statusCode = err.statusCode || err.status || err.response?.status;
      const message = err.message || err.response?.data?.message;

      if (statusCode === 401) {
        if (message === "Account is disabled") {
          setGeneralError(
            "Tài khoản đang tạm nghỉ ngơi một chút. Liên hệ admin để cùng bé quay lại lớp nhé! 🔒"
          );
        } else {
          setGeneralError(
            "Email hoặc mật khẩu chưa đúng rồi. Đừng nản lòng, ba mẹ thử lại nhé! 🌟"
          );
        }
      } else if (statusCode === 500) {
        setGeneralError(
          "Máy chủ đang bận học bài một chút. Ba mẹ đợi vài phút rồi quay lại nhé! 🛠️"
        );
      } else {
        setGeneralError(
          "Có một lỗi nhỏ xảy ra. Ba mẹ kiểm tra lại kết nối mạng nhé! 🌐"
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    window.location.href = `${API_URL}/auth/google`;
  };

  return (
    <div className="min-h-screen w-full bg-blue-500 flex items-center justify-center p-4 md:p-8">
      <div className="flex w-full max-w-5xl bg-white rounded-[2.5rem] shadow-2xl overflow-hidden min-h-[650px]">
        {/* CỘT TRÁI - KHÔNG GIAN CỔ VŨ HỌC TẬP (Giữ nguyên) */}
        <div className="relative hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-600 to-indigo-700 items-center p-16 overflow-hidden">
          <div className="absolute top-10 left-10 animate-bounce transition-all duration-1000">
            <BookOpen
              size={48}
              className="text-blue-200 opacity-40 rotate-12"
            />
          </div>
          <div className="absolute bottom-20 left-20 animate-pulse">
            <Star size={64} className="text-yellow-300 opacity-50 -rotate-12" />
          </div>
          <div className="absolute top-20 right-10 animate-bounce delay-700">
            <Trophy size={56} className="text-orange-300 opacity-40" />
          </div>
          <div className="absolute bottom-10 right-20 animate-pulse delay-500">
            <GraduationCap
              size={72}
              className="text-white opacity-30 rotate-12"
            />
          </div>

          <div className="relative z-10 text-white">
            <div className="bg-white/20 w-fit px-4 py-1 rounded-full text-xs font-bold tracking-widest mb-6 backdrop-blur-md uppercase">
              LEARN WITH KIDS
            </div>
            <h1 className="text-5xl font-extrabold mb-6 leading-tight">
              Chinh Phục <br /> Tri Thức Mới
            </h1>
            <p className="text-lg leading-relaxed opacity-90 max-w-sm font-medium">
              Cùng con bắt đầu chuyến phiêu lưu tri thức kỳ thú nhất ngay hôm
              nay!
            </p>
            <div className="mt-10 flex gap-3">
              <div className="w-12 h-1.5 bg-yellow-300 rounded-full"></div>
              <div className="w-4 h-1.5 bg-white/30 rounded-full"></div>
              <div className="w-4 h-1.5 bg-white/30 rounded-full"></div>
            </div>
          </div>
        </div>

        {/* CỘT PHẢI - LOGIN FORM */}
        <div className="flex-1 flex items-center justify-center p-8 md:p-14 bg-white">
          <div className="w-full max-w-sm">
            <div className="mb-10 text-center">
              <h2 className="text-4xl font-bold text-gray-800 mb-3">
                Chào cả nhà! 👋
              </h2>
              <p className="text-sm text-gray-500 font-medium">
                Sẵn sàng cho hành trình học tập hôm nay chưa?
              </p>
            </div>

            <form onSubmit={handleLogin} noValidate className="space-y-5">
              {/* Hiển thị lỗi chung (sai pass, mất mạng...) */}
              {generalError && (
                <div className="flex items-center gap-2 p-4 bg-red-50 border border-red-100 rounded-2xl text-red-500 text-xs font-medium animate-shake">
                  <AlertCircle size={16} /> {generalError}
                </div>
              )}

              {/* INPUT EMAIL */}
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
                    <User size={18} />
                  </div>
                  <input
                    name="email" // Quan trọng để handleChange hoạt động
                    type="email"
                    placeholder="Nhập email của bạn"
                    className={`w-full pl-12 pr-4 py-4 border-2 rounded-2xl outline-none text-sm transition-all
                      ${
                        errors.email
                          ? "bg-red-50 border-red-500 text-red-900 focus:bg-white"
                          : "bg-gray-50 border-transparent focus:border-blue-500 focus:bg-white"
                      }
                    `}
                    value={formData.email}
                    onChange={handleChange}
                    onBlur={handleBlur}
                  />
                </div>
                {errors.email && (
                  <p className="text-red-500 text-xs font-medium ml-1 animate-pulse">
                    {errors.email}
                  </p>
                )}
              </div>

              {/* INPUT PASSWORD */}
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
                    placeholder="Nhập mật khẩu của bạn"
                    className={`w-full pl-12 pr-20 py-4 border-2 rounded-2xl outline-none text-sm transition-all
                      ${
                        errors.password
                          ? "bg-red-50 border-red-500 text-red-900 focus:bg-white"
                          : "bg-gray-50 border-transparent focus:border-blue-500 focus:bg-white"
                      }
                    `}
                    value={formData.password}
                    onChange={handleChange}
                    onBlur={handleBlur}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-4 flex items-center text-gray-400 hover:text-blue-600 transition-colors px-2"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-red-500 text-xs font-medium ml-1">
                    {errors.password}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between px-1">
                <label className="flex items-center cursor-pointer group">
                  <input
                    type="checkbox"
                    className="w-4 h-4 rounded-lg border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                  />
                  <span className="ml-2 text-[12px] text-gray-500 font-semibold group-hover:text-gray-700">
                    Ghi nhớ đăng nhập
                  </span>
                </label>
                <a
                  href="/forgot-password"
                  className="text-[12px] font-bold text-blue-600 hover:text-blue-800 underline-offset-4 hover:underline"
                >
                  Quên mật khẩu?
                </a>
              </div>

              {/* NÚT SUBMIT & GOOGLE */}
              <div className="space-y-4 pt-4">
                <button
                  type="submit"
                  disabled={!isFormValid || isLoading}
                  className={`w-full font-bold py-4 rounded-2xl shadow-xl transition-all flex justify-center items-center gap-2
                    ${
                      !isFormValid || isLoading
                        ? "bg-gray-300 text-gray-500 cursor-not-allowed shadow-none"
                        : "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-blue-200 active:scale-[0.98]"
                    }
                  `}
                >
                  {isLoading ? "Đang xử lý..." : "Bắt đầu học ngay 🚀"}
                </button>

                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  className="w-full bg-white border-2 border-gray-100 hover:border-gray-200 hover:bg-gray-50 text-gray-600 font-bold py-4 rounded-2xl transition-all flex justify-center items-center gap-2 text-sm"
                >
                  <img
                    src="https://www.svgrepo.com/show/475656/google-color.svg"
                    alt="Google"
                    className="w-5 h-5"
                  />
                  Đăng nhập với Google
                </button>
              </div>
            </form>

            <div className="mt-10 text-center">
              <p className="text-sm text-gray-500 font-medium">
                Chưa có tài khoản?{" "}
                <a
                  href="/register"
                  className="text-blue-600 font-extrabold hover:underline decoration-2"
                >
                  Đăng ký ngay
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
