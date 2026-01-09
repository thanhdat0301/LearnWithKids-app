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
  Play,
  ChevronDown,
  Loader2,
} from "lucide-react";
import { apiClient, type Student } from "@/lib/api";
import {
  useStudentStore,
  useSelectedStudent,
  useStudents,
  useStudentLoading,
} from "@/lib/store/student-store";

interface ParentLayoutProps {
  children: ReactNode;
}

const menuItems = [
  { icon: LayoutDashboard, label: "Overview", href: "/parent/dashboard" },
  { icon: Users, label: "My Kids", href: "/parent/kids" },
  { icon: BookOpen, label: "Lesson Library", href: "/parent/library" },
  { icon: BarChart3, label: "Reports", href: "/parent/reports" },
  { icon: Settings, label: "Settings", href: "/parent/settings" },
];

export default function ParentLayout({ children }: ParentLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();

  // 🎯 Use Zustand store instead of local state
  const selectedStudent = useSelectedStudent();
  const students = useStudents();
  const isLoading = useStudentLoading();
  const { setSelectedStudent, setStudents, setLoading } = useStudentStore();

  const [isChildDropdownOpen, setIsChildDropdownOpen] = useState(false);

  // Load students from API and sync with Zustand store
  useEffect(() => {
    const loadStudents = async () => {
      try {
        setLoading(true);
        const fetchedStudents = await apiClient.getStudents();

        // Save to Zustand store
        setStudents(fetchedStudents);

        // If no student selected yet, select first one
        if (!selectedStudent && fetchedStudents.length > 0) {
          const firstStudent = fetchedStudents[0];

          setSelectedStudent(firstStudent);
        } else if (selectedStudent) {
          // Verify selected student still exists
          const exists = fetchedStudents.find(
            (s) => s.id === selectedStudent.id
          );
          if (!exists) {
            setSelectedStudent(fetchedStudents[0] || null);
          } else {
          }
        }
      } catch (err) {
      } finally {
        setLoading(false);
      }
    };

    loadStudents();
  }, [selectedStudent, setLoading, setSelectedStudent, setStudents]);

  const handleStartLearning = () => {
    if (selectedStudent) {
      // Zustand automatically persists, no need for localStorage
      // Dispatch event to notify MapPage
      window.dispatchEvent(new Event("studentChanged"));
      router.push("/kids/map");
    }
  };

  const handleSelectChild = (learner: Student) => {
    // Update Zustand store (automatically persists to localStorage)
    setSelectedStudent(learner);

    // Dispatch event to notify MapPage (if already on MapPage)
    window.dispatchEvent(new Event("studentChanged"));

    setIsChildDropdownOpen(false);
  };

  const handleLogout = async () => {
    try {
      await apiClient.logout();
    } finally {
      // ✅ Use window.location to force full reload
      window.location.href = "/login";
    }
  };

  const getBreadcrumb = () => {
    const parts = pathname.split("/").filter(Boolean);
    return parts.map((part, index) => ({
      label: part.charAt(0).toUpperCase() + part.slice(1),
      href: "/" + parts.slice(0, index + 1).join("/"),
      isLast: index === parts.length - 1,
    }));
  };

  const breadcrumbs = getBreadcrumb();

  return (
    <div className="flex h-screen bg-gray-50 font-parent">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
        {/* Logo */}
        <div className="p-6 border-b border-gray-200">
          <h1 className="text-2xl font-bold text-blue-600">LearnWithKids</h1>
        </div>

        {/* Menu Items */}
        <nav className="flex-1 p-4 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-lg transition-colors",
                  isActive
                    ? "bg-blue-50 text-blue-600 font-semibold"
                    : "text-gray-700 hover:bg-gray-100"
                )}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Logout Button */}
        <div className="p-4 border-t border-gray-200">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 w-full text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span>Đăng xuất</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-sm">
              {breadcrumbs.map((crumb, index) => (
                <div key={crumb.href} className="flex items-center gap-2">
                  {index > 0 && (
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                  )}
                  {crumb.isLast ? (
                    <span className="text-gray-900 font-semibold">
                      {crumb.label}
                    </span>
                  ) : (
                    <Link
                      href={crumb.href}
                      className="text-gray-600 hover:text-gray-900"
                    >
                      {crumb.label}
                    </Link>
                  )}
                </div>
              ))}
            </div>

            {/* Right Side - Child Selector & Start Button */}
            <div className="flex items-center gap-4">
              {/* Child Selector Dropdown */}
              <div className="relative">
                {isLoading ? (
                  <div className="px-4 py-2 bg-gray-100 rounded-lg flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-gray-600" />
                    <span className="text-gray-600">Đang tải...</span>
                  </div>
                ) : selectedStudent ? (
                  <>
                    <button
                      onClick={() => {
                        setIsChildDropdownOpen(!isChildDropdownOpen);
                      }}
                      className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
                    >
                      <span className="text-2xl">{selectedStudent.avatar}</span>
                      <span className="font-medium text-gray-900">
                        {selectedStudent.nickname}
                      </span>
                      <ChevronDown className="w-4 h-4 text-gray-600" />
                    </button>

                    {isChildDropdownOpen && (
                      <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
                        {(() => {
                          students.forEach((l: Student, i: number) => {});
                          return null;
                        })()}
                        {students.map((learner: Student) => (
                          <button
                            key={learner.id}
                            onClick={() => {
                              handleSelectChild(learner);
                            }}
                            className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-50 transition"
                          >
                            <span className="text-2xl">{learner.avatar}</span>
                            <span className="font-medium text-gray-900">
                              {learner.nickname}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </>
                ) : null}
              </div>

              {/* Start Learning Button */}
              <button
                onClick={handleStartLearning}
                disabled={!selectedStudent || isLoading}
                className="flex items-center gap-2 px-6 py-2 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-lg transition shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Play className="w-5 h-5" />
                <span>BẮT ĐẦU HỌC NGAY</span>
              </button>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto p-6">{children}</main>
      </div>
    </div>
  );
}
