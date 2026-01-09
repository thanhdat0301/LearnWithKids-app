"use client";

import { useState } from "react";
import { Lock, Eye, EyeOff, Loader2, X, ShieldCheck } from "lucide-react";
import { apiClient } from "@/lib/api";

interface ChangePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function ChangePasswordModal({
  isOpen,
  onClose,
  onSuccess,
}: ChangePasswordModalProps) {
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Kiểm tra logic cơ bản
    if (formData.newPassword !== formData.confirmPassword) {
      setError("Mật khẩu mới và xác nhận không khớp nhau ba mẹ nhé!");
      return;
    }

    if (formData.newPassword.length < 6) {
      setError("Mật khẩu mới nên có ít nhất 6 ký tự để bảo mật hơn.");
      return;
    }

    try {
      setLoading(true);
      await apiClient.changePassword({
        oldPassword: formData.oldPassword,
        newPassword: formData.newPassword,
      });

      onSuccess(); // Hiện SuccessModal ở trang cha
      onClose(); // Đóng modal này
      setFormData({ oldPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err: any) {
      setError(
        err.message || "Mật khẩu cũ không chính xác, ba mẹ kiểm tra lại nhé!"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-md"
        onClick={onClose}
      />

      <div className="relative bg-white rounded-[2.5rem] w-full max-w-md p-8 shadow-2xl border-b-8 border-gray-200 animate-in fade-in zoom-in duration-300">
        {/* Nút đóng */}
        <button
          onClick={onClose}
          className="absolute right-6 top-6 text-gray-400 hover:text-gray-600"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <ShieldCheck className="w-8 h-8 text-blue-600" />
          </div>
          <h2 className="text-2xl font-black text-gray-800 uppercase">
            Đổi mật khẩu
          </h2>
          <p className="text-gray-500 text-sm mt-1">
            Ba mẹ hãy nhập mật khẩu mới để bảo vệ tài khoản
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Mật khẩu cũ */}
          <PasswordField
            label="Mật khẩu hiện tại"
            value={formData.oldPassword}
            show={showOld}
            setShow={setShowOld}
            onChange={(val) => setFormData({ ...formData, oldPassword: val })}
          />

          {/* Mật khẩu mới */}
          <PasswordField
            label="Mật khẩu mới"
            value={formData.newPassword}
            show={showNew}
            setShow={setShowNew}
            onChange={(val) => setFormData({ ...formData, newPassword: val })}
          />

          {/* Xác nhận mật khẩu mới */}
          <PasswordField
            label="Xác nhận mật khẩu mới"
            value={formData.confirmPassword}
            show={showNew} // Dùng chung mắt với pass mới cho tiện
            setShow={setShowNew}
            onChange={(val) =>
              setFormData({ ...formData, confirmPassword: val })
            }
          />

          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-xl text-xs font-bold flex items-center gap-2 animate-shake">
              <span>⚠️</span> {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-70"
          >
            {loading ? (
              <Loader2 className="animate-spin w-5 h-5" />
            ) : (
              "Xác nhận đổi mật khẩu"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

// Component phụ cho ô nhập mật khẩu
function PasswordField({ label, value, show, setShow, onChange }: any) {
  return (
    <div>
      <label className="block text-xs font-black text-gray-400 uppercase ml-1 mb-2 tracking-widest">
        {label}
      </label>
      <div className="relative">
        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-300" />
        <input
          type={show ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required
          className="w-full pl-12 pr-12 py-3.5 border-2 border-gray-100 rounded-2xl outline-none focus:border-blue-400 transition-all font-medium"
        />
        <button
          type="button"
          onClick={() => setShow(!show)}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-300 hover:text-blue-500"
        >
          {show ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
        </button>
      </div>
    </div>
  );
}
