"use client";

import { useState, ReactNode, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  BookOpen,
  BarChart3,
  Settings,
  LogOut,
  ChevronRight,
  ChevronLeft,
  Search,
  Moon,
  Bell,
  Check,
  PlayCircle,
  GraduationCap, // Icon logo mới
} from "lucide-react";
import { cn } from "@/lib/utils";
import { apiClient, type Student } from "@/lib/api";
import { useTheme } from "next-themes";
import {
  useStudentStore,
  useSelectedStudent,
  useStudents,
  useStudentLoading,
} from "@/lib/store/student-store";
import StudentAvatar from "@/components/features/kids/student-avatar";

interface ParentLayoutProps {
  children: ReactNode;
}

// Menu đã được Việt hóa
const menuItems = [
  { icon: LayoutDashboard, label: "Tổng quan", href: "/parent/dashboard" },
  { icon: Users, label: "Hồ sơ các bé", href: "/parent/kids" },
  { icon: BookOpen, label: "Thư viện bài học", href: "/parent/library" },
  { icon: BarChart3, label: "Báo cáo học tập", href: "/parent/reports" },
  { icon: Settings, label: "Cài đặt", href: "/parent/settings" },
];

export default function ParentLayout({ children }: ParentLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();

  // State UI
  const [isCollapsed, setIsCollapsed] = useState(false);
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // State Logic Store (Zustand)
  const selectedStudent = useSelectedStudent();
  const students = useStudents();
  const isLoading = useStudentLoading();
  const { setSelectedStudent, setStudents, setLoading } = useStudentStore();

  // State Dropdown
  const [isChildDropdownOpen, setIsChildDropdownOpen] = useState(false);

  const isImageUrl = (str: string) => {
    return str?.startsWith("http://") || str?.startsWith("https://");
  };

  const loadStudents = async () => {
    try {
      setLoading(true);
      // Giả sử API lấy danh sách học sinh
      const data = await apiClient.getStudents();
      setStudents(data);

      // Tự động chọn bé đầu tiên nếu chưa có bé nào được chọn
      if (data.length > 0 && !selectedStudent) {
        setSelectedStudent(data[0]);
      }
    } catch (error) {
      console.error("Lỗi khi tải danh sách học sinh:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setMounted(true);
    loadStudents();
  }, []);

  useEffect(() => {
    const handleRefresh = () => {
      console.log("♻️ Đang làm mới Dropdown list...");
      loadStudents();
    };

    window.addEventListener("refreshStudents", handleRefresh);

    return () => {
      window.removeEventListener("refreshStudents", handleRefresh);
    };
  }, []);

  // --- LOGIC XỬ LÝ CHÍNH (Đã kiểm tra kỹ) ---

  const handleStartLearning = () => {
    if (selectedStudent) {
      // Dispatch sự kiện để MapPage nhận biết (nếu cần sync realtime)
      window.dispatchEvent(new Event("studentChanged"));
      // Chuyển hướng sang trang bản đồ
      router.push("/kids/map");
    }
  };

  const handleSelectChild = (learner: Student) => {
    // Cập nhật Zustand Store (Store này nên có logic persist vào localStorage)
    setSelectedStudent(learner);

    // Bắn sự kiện global để các component khác (như Map) cập nhật lại nếu đang mount
    window.dispatchEvent(new Event("studentChanged"));

    // Đóng dropdown
    setIsChildDropdownOpen(false);
  };

  const handleLogout = async () => {
    try {
      await apiClient.logout();
    } finally {
      window.location.href = "/login";
    }
  };

  if (!mounted) return null;

  return (
    // Background thay đổi thành #F5F7FA cho cảm giác hiện đại, sạch sẽ hơn
    <div className="flex h-screen bg-[#F5F7FA] font-sans overflow-hidden transition-colors dark:bg-slate-900">
      {/* --- SIDEBAR --- */}
      <aside
        className={cn(
          "relative h-screen py-4 pl-4 transition-all duration-300 ease-in-out z-20",
          isCollapsed ? "w-24" : "w-72"
        )}
      >
        <div className="h-full bg-white dark:bg-slate-800 rounded-[2rem] shadow-xl flex flex-col relative transition-all duration-300 border border-slate-100 dark:border-slate-700">
          {/* Nút Thu/Phóng Sidebar */}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="absolute -right-3 top-12 w-7 h-7 bg-indigo-600 text-white rounded-full flex items-center justify-center shadow-md hover:bg-indigo-700 transition-transform z-50 hover:scale-110"
          >
            {isCollapsed ? (
              <ChevronRight size={16} />
            ) : (
              <ChevronLeft size={16} />
            )}
          </button>

          {/* Logo & Tên ứng dụng */}
          <div
            className={cn(
              "flex items-center gap-3 p-6 mb-2 transition-all",
              isCollapsed ? "justify-center px-2" : ""
            )}
          >
            <div className="min-w-[40px] h-[40px] bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
              <GraduationCap size={24} />
            </div>
            {!isCollapsed && (
              <div className="flex flex-col overflow-hidden whitespace-nowrap">
                <span className="font-bold text-slate-800 dark:text-white text-lg">
                  LearnWithKids
                </span>
                <span className="text-xs text-slate-500 font-medium">
                  Cổng thông tin phụ huynh
                </span>
              </div>
            )}
          </div>

          {/* Thanh tìm kiếm */}
          <div
            className={cn(
              "px-4 mb-6 transition-all duration-300",
              isCollapsed ? "px-2" : ""
            )}
          >
            <div
              className={cn(
                "bg-slate-50 dark:bg-slate-700 flex items-center gap-2 rounded-xl border border-slate-100 dark:border-transparent focus-within:border-indigo-300 focus-within:ring-2 focus-within:ring-indigo-100 transition-all",
                isCollapsed ? "justify-center p-3 aspect-square" : "px-3 py-3"
              )}
            >
              <Search className="w-5 h-5 text-slate-400" />
              {!isCollapsed && (
                <input
                  type="text"
                  placeholder="Tìm kiếm..."
                  className="bg-transparent border-none outline-none text-sm w-full text-slate-600 dark:text-slate-200 placeholder-slate-400"
                />
              )}
            </div>
          </div>

          {/* Menu Items */}
          <nav className="flex-1 px-4 space-y-2 overflow-y-auto no-scrollbar">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-4 px-3 py-3.5 rounded-xl transition-all duration-200 group relative",
                    isActive
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-200"
                      : "text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-slate-700",
                    isCollapsed ? "justify-center" : ""
                  )}
                >
                  <Icon
                    className={cn(
                      "w-5 h-5 min-w-[20px]",
                      isActive ? "text-white" : ""
                    )}
                  />
                  {!isCollapsed && (
                    <span className="font-medium whitespace-nowrap">
                      {item.label}
                    </span>
                  )}
                  {/* Tooltip khi thu gọn */}
                  {isCollapsed && (
                    <div className="absolute left-14 ml-2 px-3 py-1.5 bg-slate-800 text-white text-xs font-medium rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 pointer-events-none shadow-lg">
                      {item.label}
                    </div>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Footer Sidebar */}
          <div className="p-4 mt-auto space-y-3">
            <button
              onClick={handleLogout}
              className={cn(
                "flex items-center gap-4 px-3 py-3 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all w-full",
                isCollapsed ? "justify-center" : ""
              )}
            >
              <LogOut className="w-5 h-5 min-w-[20px]" />
              {!isCollapsed && <span className="font-medium">Đăng xuất</span>}
            </button>

            {/* Dark Mode Toggle */}
            <div
              className={cn(
                "bg-slate-50 dark:bg-slate-700 rounded-xl p-3 flex items-center transition-all",
                isCollapsed
                  ? "justify-center bg-transparent"
                  : "justify-between"
              )}
            >
              {!isCollapsed && (
                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                  <Moon className="w-4 h-4" />
                  <span className="text-sm font-medium">Giao diện tối</span>
                </div>
              )}
              <button
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                className={cn(
                  "w-11 h-6 bg-slate-200 dark:bg-indigo-600 rounded-full relative transition-colors duration-300 focus:outline-none",
                  isCollapsed
                    ? "hidden group-hover:block absolute left-4 bottom-20 shadow-lg"
                    : "block"
                )}
              >
                <div
                  className={cn(
                    "w-4 h-4 bg-white rounded-full absolute top-1 transition-transform duration-300 shadow-sm",
                    theme === "dark" ? "left-6" : "left-1"
                  )}
                />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* --- MAIN CONTENT --- */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden relative">
        <header className="px-8 py-6 flex items-center justify-between z-10">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
              {menuItems.find((i) => i.href === pathname)?.label || "Tổng quan"}
            </h1>
            <p className="text-sm text-slate-500 mt-1 font-medium">
              Chào mừng ba mẹ quay trở lại! 👋
            </p>
          </div>

          <div className="flex items-center gap-4">
            {/* --- 1. DROPDOWN CHỌN BÉ (Đặt trước để chọn ngữ cảnh) --- */}
            <div className="relative">
              <button
                onClick={() => setIsChildDropdownOpen(!isChildDropdownOpen)}
                disabled={isLoading}
                className="flex items-center gap-3 bg-white dark:bg-slate-800 pl-2 pr-4 py-2 rounded-full shadow-sm hover:shadow-md transition-all border border-transparent focus:border-indigo-200 outline-none group"
              >
                {isLoading ? (
                  <div className="flex items-center gap-2 px-2">
                    <div className="w-9 h-9 rounded-full bg-slate-200 animate-pulse" />
                    <div className="w-24 h-4 bg-slate-200 rounded animate-pulse" />
                  </div>
                ) : selectedStudent ? (
                  <>
                    <div className="w-9 h-9 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xl shadow-inner border-2 border-white">
                      <StudentAvatar
                        src={selectedStudent.avatar}
                        alt={selectedStudent.nickname}
                      />
                    </div>
                    <div className="flex flex-col items-start mr-1">
                      <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider leading-none mb-0.5">
                        Đang chọn
                      </span>
                      <span className="font-bold text-slate-700 dark:text-slate-200 text-sm leading-none">
                        {selectedStudent.nickname}
                      </span>
                    </div>
                    <ChevronRight
                      className={cn(
                        "w-4 h-4 text-slate-400 group-hover:text-indigo-500 transition-all duration-200",
                        isChildDropdownOpen ? "-rotate-90" : "rotate-90"
                      )}
                    />
                  </>
                ) : (
                  <span className="text-sm text-slate-500 px-2 font-medium">
                    Chọn hồ sơ bé
                  </span>
                )}
              </button>

              {/* Menu Dropdown */}
              {isChildDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setIsChildDropdownOpen(false)}
                  />

                  <div className="absolute top-full right-0 mt-3 w-72 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-700 z-40 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                    <div className="p-3 border-b border-slate-50 dark:border-slate-700 bg-slate-50/50">
                      <span className="text-xs font-bold text-slate-500 uppercase tracking-wider pl-2">
                        Chuyển đổi hồ sơ
                      </span>
                    </div>

                    <div className="max-h-60 overflow-y-auto p-2 space-y-1 custom-scrollbar">
                      {students.map((student) => {
                        const isSelected = selectedStudent?.id === student.id;
                        return (
                          <button
                            key={student.id}
                            // --- Gọi hàm handleSelectChild ---
                            onClick={() => handleSelectChild(student)}
                            className={cn(
                              "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-left",
                              isSelected
                                ? "bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300"
                                : "hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300"
                            )}
                          >
                            <div className="w-10 h-10 rounded-full bg-white dark:bg-slate-600 flex items-center justify-center text-xl shadow-sm border border-slate-100 relative overflow-hidden shrink-0">
                              <StudentAvatar
                                src={student.avatar}
                                alt={student.nickname}
                              />
                            </div>
                            <div className="flex-1">
                              <p className="font-bold text-sm">
                                {student.nickname}
                              </p>
                              <p className="text-xs text-slate-400 mt-0.5">
                                Cấp độ {student.level || 1}
                              </p>
                            </div>
                            {isSelected && (
                              <div className="w-6 h-6 bg-indigo-600 rounded-full flex items-center justify-center">
                                <Check size={14} className="text-white" />
                              </div>
                            )}
                          </button>
                        );
                      })}

                      {students.length === 0 && (
                        <div className="p-6 text-center text-sm text-slate-400">
                          Chưa có hồ sơ bé nào.
                        </div>
                      )}
                    </div>

                    <div className="p-2 border-t border-slate-50 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
                      <Link
                        href="/parent/kids"
                        className="flex items-center justify-center gap-2 w-full py-2.5 text-xs font-bold text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 rounded-lg transition-all uppercase tracking-wide"
                      >
                        + Thêm bé mới
                      </Link>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* --- 2. NÚT BẮT ĐẦU HỌC (Nổi bật nhất) --- */}
            <button
              onClick={handleStartLearning}
              disabled={!selectedStudent}
              title="Đi đến bản đồ học tập"
              className="flex items-center gap-2 pl-4 pr-5 py-2.5 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-full font-bold shadow-lg shadow-emerald-200 hover:shadow-emerald-300 hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
            >
              <PlayCircle
                size={22}
                fill="currentColor"
                className="text-white/20"
              />
              <span className="hidden sm:inline">Vào học ngay</span>
            </button>

            {/* Thông báo */}
            <div className="h-8 w-[1px] bg-slate-200 mx-1"></div>
            <button className="p-2.5 text-slate-400 hover:bg-white hover:text-indigo-600 hover:shadow-sm rounded-full transition-all relative">
              <Bell size={20} />
              {/* Dot thông báo đỏ */}
              <span className="absolute top-2 right-2.5 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
            </button>
          </div>
        </header>

        {/* Khu vực nội dung chính */}
        <main className="flex-1 overflow-auto px-8 pb-8">{children}</main>
      </div>
    </div>
  );
}
