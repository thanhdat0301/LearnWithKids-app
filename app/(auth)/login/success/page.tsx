"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";

// Component con để xử lý logic lấy params
function SuccessHandler() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState("");

  useEffect(() => {
    const token = searchParams.get("token");
    const userId = searchParams.get("userId");

    if (token) {
      try {
        // 1. Lưu token vào LocalStorage
        localStorage.setItem("accessToken", token);

        // (Tùy chọn) Lưu User ID
        if (userId) localStorage.setItem("userId", userId);

        // 2. Chuyển hướng sang trang chọn hồ sơ (hoặc trang chủ)
        // Dùng window.location để reset sạch state của app với token mới
        window.location.href = "/select-profile";
      } catch (err) {
        console.error("Lỗi khi lưu token:", err);
        setError("Không thể lưu phiên đăng nhập.");
      }
    } else {
      setError("Không tìm thấy thông tin xác thực.");
      // Quay về login sau 3s nếu lỗi
      setTimeout(() => router.push("/login"), 3000);
    }
  }, [searchParams, router]);

  if (error) {
    return (
      <div className="flex flex-col items-center">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4 text-4xl">
          😥
        </div>
        <h2 className="text-xl font-bold text-gray-800 mb-2">
          Đăng nhập thất bại
        </h2>
        <p className="text-gray-500 text-sm">{error}</p>
        <button
          onClick={() => router.push("/login")}
          className="mt-6 px-6 py-2 bg-blue-600 text-white rounded-xl font-bold text-sm hover:bg-blue-700 transition"
        >
          Quay lại đăng nhập
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center">
      <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
      <h2 className="text-xl font-bold text-gray-800 mb-2">
        Đang đăng nhập...
      </h2>
      <p className="text-gray-500 text-sm">
        Đợi xíu nha, chúng mình đang chuẩn bị lớp học cho bé! 🚀
      </p>
    </div>
  );
}

// Component chính export ra ngoài (Bọc Suspense để tránh lỗi build Next.js)
export default function LoginSuccessPage() {
  return (
    <div className="min-h-screen w-full bg-blue-50 flex flex-col items-center justify-center p-4">
      <div className="bg-white p-8 rounded-3xl shadow-xl flex flex-col items-center max-w-sm w-full text-center">
        <Suspense fallback={<div className="text-blue-600">Đang tải...</div>}>
          <SuccessHandler />
        </Suspense>
      </div>
    </div>
  );
}
