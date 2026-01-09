"use client";

import { useEffect, useState } from "react";
import {
  User,
  Mail,
  Lock,
  Bell,
  Volume2,
  Music,
  Save,
  Loader2,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { apiClient } from "@/lib/api";
import SuccessModal from "./SuccessModal";
import ChangePasswordModal from "./ChangePasswordModal";

export function SettingsPage() {
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showChangePass, setShowChangePass] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const [accountData, setAccountData] = useState({
    firstName: "",
    lastName: "",
    email: "",
  });

  // State cấu hình ứng dụng
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        setLoading(true);
        const user = await apiClient.getProfile();
        setAccountData({
          firstName: user.firstName || "",
          lastName: user.lastName || "",
          email: user.email || "",
        });
        if (user.settings) {
          setSoundEnabled(user.settings.sfx);
          setMusicEnabled(user.settings.music);
          setNotificationsEnabled(user.settings.notifications);
        }
      } catch (error) {
        console.error("Lỗi khi tải thông tin ba mẹ:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchUserData();
  }, []);

  const handlePassSuccess = () => {
    setSuccessMessage(
      "Mật khẩu đã được thay đổi thành công! Hãy ghi nhớ mật khẩu mới nhé. ✨"
    );
    setShowSuccessModal(true);
  };

  const handleUpdateProfile = async () => {
    try {
      setIsSaving(true);
      await apiClient.updateProfile({
        firstName: accountData.firstName,
        lastName: accountData.lastName,
        // settings: { ... } // Nếu có API update settings thì gọi ở đây
      });
      setSuccessMessage("Cập nhật thông tin tài khoản thành công! ✨");
      setShowSuccessModal(true);
    } catch (error) {
      console.error("Lỗi cập nhật:", error);
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return <SettingsSkeleton />;
  }

  return (
    <div className="min-h-screen bg-gray-50/50 p-6 md:p-10 font-parent">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header Section */}
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl md:text-4xl font-black text-gray-900 tracking-tight">
            Cài đặt tài khoản
          </h1>
          <p className="text-gray-500 font-medium">
            Quản lý thông tin cá nhân và tùy chỉnh trải nghiệm ứng dụng.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* LEFT COLUMN: Profile Form */}
          <div className="lg:col-span-2 space-y-6">
            <section className="bg-white rounded-[2rem] p-6 md:p-8 shadow-sm border border-gray-100 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-indigo-600" />

              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600">
                  <User className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    Thông tin chung
                  </h2>
                  <p className="text-sm text-gray-500">
                    Thông tin hiển thị của phụ huynh
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <InputField
                  label="Họ (Last Name)"
                  value={accountData.firstName}
                  onChange={(val) =>
                    setAccountData({ ...accountData, firstName: val })
                  }
                  placeholder="Nhập họ..."
                />
                <InputField
                  label="Tên (First Name)"
                  value={accountData.lastName}
                  onChange={(val) =>
                    setAccountData({ ...accountData, lastName: val })
                  }
                  placeholder="Nhập tên..."
                />

                <div className="md:col-span-2">
                  <div className="group">
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                      Email đăng nhập
                    </label>
                    <div className="relative flex items-center">
                      <Mail className="absolute left-4 w-5 h-5 text-gray-400" />
                      <input
                        type="email"
                        value={accountData.email}
                        readOnly
                        className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-2xl text-gray-500 font-medium focus:outline-none cursor-not-allowed select-none"
                      />
                      <div className="absolute right-4 text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded-lg border border-green-100 flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3" /> Đã xác thực
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section className="bg-white rounded-[2rem] p-6 md:p-8 shadow-sm border border-gray-100 relative overflow-hidden">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-600">
                  <Lock className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Bảo mật</h2>
                  <p className="text-sm text-gray-500">
                    Quản lý mật khẩu đăng nhập
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 border border-gray-100 rounded-2xl bg-gray-50/50">
                <div className="flex items-center gap-3">
                  <div className="hidden md:block text-2xl tracking-widest text-gray-400 font-black">
                    ••••••••
                  </div>
                  <span className="md:hidden text-sm text-gray-500 font-medium">
                    Mật khẩu hiện tại
                  </span>
                </div>
                <button
                  onClick={() => setShowChangePass(true)}
                  className="px-5 py-2.5 bg-white border border-gray-200 shadow-sm text-gray-700 font-bold rounded-xl hover:bg-gray-50 hover:border-gray-300 transition-all text-sm"
                >
                  Đổi mật khẩu
                </button>
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN: Preferences & Actions */}
        </div>
      </div>

      {/* Modals */}
      <ChangePasswordModal
        isOpen={showChangePass}
        onClose={() => setShowChangePass(false)}
        onSuccess={handlePassSuccess}
      />
      <SuccessModal
        isOpen={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        message={successMessage}
      />
    </div>
  );
}

// --- Sub-components for Cleaner Code ---

function InputField({ label, value, onChange, placeholder }: any) {
  return (
    <div className="group">
      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 group-focus-within:text-indigo-600 transition-colors">
        {label}
      </label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-5 py-4 bg-white border-2 border-gray-100 rounded-2xl text-gray-900 font-semibold placeholder:font-normal placeholder:text-gray-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all"
      />
    </div>
  );
}

function ToggleItem({
  icon,
  label,
  desc,
  enabled,
  onChange,
  color = "blue",
}: any) {
  const bgColors: any = {
    blue: enabled ? "bg-blue-500" : "bg-gray-200",
    indigo: enabled ? "bg-indigo-500" : "bg-gray-200",
    pink: enabled ? "bg-pink-500" : "bg-gray-200",
  };

  return (
    <div
      className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-2xl transition-colors cursor-pointer"
      onClick={() => onChange(!enabled)}
    >
      <div className="flex items-center gap-3">
        <div
          className={`p-2 rounded-xl ${
            enabled
              ? "bg-white text-gray-900 shadow-sm border border-gray-100"
              : "bg-gray-100 text-gray-400"
          }`}
        >
          {icon}
        </div>
        <div>
          <p
            className={`font-bold text-sm ${
              enabled ? "text-gray-900" : "text-gray-500"
            }`}
          >
            {label}
          </p>
          <p className="text-xs text-gray-400 font-medium">{desc}</p>
        </div>
      </div>

      <div
        className={`relative w-12 h-7 rounded-full transition-colors duration-300 ${bgColors[color]}`}
      >
        <div
          className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full shadow-md transition-transform duration-300 ${
            enabled ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </div>
    </div>
  );
}

function SettingsSkeleton() {
  return (
    <div className="min-h-screen bg-gray-50 p-10 flex flex-col items-center justify-center space-y-4">
      <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
      <p className="text-gray-400 font-medium animate-pulse">
        Đang tải cài đặt...
      </p>
    </div>
  );
}
