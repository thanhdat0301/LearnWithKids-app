"use client";

import { useRouter } from "next/navigation";
import { Plus, LogOut, Loader2, ShieldCheck } from "lucide-react";
import { useState, useEffect } from "react";
import { apiClient, type Student } from "@/lib/api";
import { useStudentStore } from "@/lib/store/student-store";
import StudentAvatar from "../kids/student-avatar";
import { PinVerificationModal } from "./PinVerificationModal";

const getAvatarColor = (index: number) => {
  const colors = [
    "bg-green-100 border-green-300",
    "bg-pink-100 border-pink-300",
    "bg-blue-100 border-blue-300",
    "bg-purple-100 border-purple-300",
    "bg-yellow-100 border-yellow-300",
    "bg-red-100 border-red-300",
    "bg-indigo-100 border-indigo-300",
    "bg-orange-100 border-orange-300",
  ];
  return colors[index % colors.length];
};

export function SelectProfilePage() {
  const router = useRouter();
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [showPinModal, setShowPinModal] = useState(false);

  const [pendingAction, setPendingAction] = useState<
    "ADD_CHILD" | "DASHBOARD" | null
  >(null);

  const { setSelectedStudent } = useStudentStore();

  useEffect(() => {
    const loadStudents = async () => {
      try {
        const data = await apiClient.getStudents();
        setStudents(data);
      } catch (err) {
        setError("Failed to load children. Please try again.");
        if (err instanceof Error && err.message.includes("401")) {
          router.push("/login");
        }
      } finally {
        setIsLoading(false);
      }
    };

    loadStudents();
  }, [router]);

  const handleSelectProfile = (studentId: number) => {
    const selectedStudent = students.find((s) => s.id === studentId);
    if (selectedStudent) {
      setSelectedStudent(selectedStudent);
      window.dispatchEvent(new Event("studentChanged"));
    }

    router.push("/kids/map");
  };

  const handleLogout = async () => {
    try {
      await apiClient.logout();
    } finally {
      window.location.href = "/login";
    }
  };

  const handleAddChildClick = () => {
    setPendingAction("ADD_CHILD");
    setShowPinModal(true);
  };

  const handleParentDashboardClick = () => {
    setPendingAction("DASHBOARD");
    setShowPinModal(true);
  };

  const handlePinSuccess = () => {
    setShowPinModal(false);

    if (pendingAction === "ADD_CHILD") {
      router.push("/parent/kids");
    } else if (pendingAction === "DASHBOARD") {
      router.push("/parent/dashboard");
    }

    // Reset action
    setPendingAction(null);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8 font-parent relative">
      {/* Logout Button */}
      <button
        onClick={handleLogout}
        className="absolute top-6 right-6 flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-900 transition"
      >
        <LogOut className="w-5 h-5" />
        <span>Đăng xuất</span>
      </button>

      <div className="max-w-5xl w-full">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Ai đang học hôm nay?
          </h1>
          <p className="text-xl text-gray-600">Chọn một hồ sơ để tiếp tục</p>
        </div>

        {isLoading && (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
          </div>
        )}

        {error && !isLoading && (
          <div className="text-center py-20">
            <p className="text-red-600 mb-4">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Thử lại
            </button>
          </div>
        )}

        {!isLoading && !error && (
          <>
            <div className="flex flex-wrap justify-center gap-8 mb-8">
              {/* Danh sách học sinh */}
              {students.map((student, index) => (
                <button
                  key={student.id}
                  onClick={() => handleSelectProfile(student.id)}
                  onMouseEnter={() => setHoveredId(student.id.toString())}
                  onMouseLeave={() => setHoveredId(null)}
                  className="group flex flex-col items-center transition-transform duration-200"
                  style={{
                    transform:
                      hoveredId === student.id.toString()
                        ? "scale(1.1)"
                        : "scale(1)",
                  }}
                >
                  <div
                    className={`w-32 h-32 rounded-full border-4 ${getAvatarColor(
                      index
                    )} flex items-center justify-center text-6xl mb-4 transition-shadow duration-200 ${
                      hoveredId === student.id.toString()
                        ? "shadow-2xl ring-4 ring-blue-400"
                        : "shadow-lg"
                    }`}
                  >
                    <StudentAvatar
                      src={student.avatar}
                      alt={student.nickname}
                    />
                  </div>
                  <span className="text-xl font-semibold text-gray-800">
                    {student.nickname}
                  </span>
                  <span className="text-sm text-gray-600 mt-1">
                    Cấp độ {student.level} • {student.xp} XP
                  </span>
                </button>
              ))}

              <button
                onClick={handleAddChildClick}
                onMouseEnter={() => setHoveredId("add")}
                onMouseLeave={() => setHoveredId(null)}
                className="group flex flex-col items-center transition-transform duration-200"
                style={{
                  transform: hoveredId === "add" ? "scale(1.1)" : "scale(1)",
                }}
              >
                <div
                  className={`w-32 h-32 rounded-full border-4 border-dashed border-gray-300 bg-gray-50 flex items-center justify-center mb-4 transition-all duration-200 ${
                    hoveredId === "add"
                      ? "shadow-2xl ring-4 ring-gray-300 bg-gray-100"
                      : "shadow-lg"
                  }`}
                >
                  <Plus className="w-12 h-12 text-gray-400" />
                </div>
                <span className="text-xl font-semibold text-gray-600">
                  Thêm trẻ em
                </span>
              </button>

              <button
                onClick={handleParentDashboardClick}
                onMouseEnter={() => setHoveredId("parent-dash")}
                onMouseLeave={() => setHoveredId(null)}
                className="group flex flex-col items-center transition-transform duration-200"
                style={{
                  transform:
                    hoveredId === "parent-dash" ? "scale(1.1)" : "scale(1)",
                }}
              >
                <div
                  className={`w-32 h-32 rounded-full border-4 border-slate-200 bg-slate-100 flex items-center justify-center mb-4 transition-all duration-200 ${
                    hoveredId === "parent-dash"
                      ? "shadow-2xl ring-4 ring-slate-300 bg-slate-200"
                      : "shadow-lg"
                  }`}
                >
                  {/* Icon khác biệt để nhận diện Admin/Phụ huynh */}
                  <ShieldCheck className="w-12 h-12 text-slate-500" />
                </div>
                <span className="text-xl font-semibold text-slate-700">
                  Phụ huynh
                </span>
                <span className="text-sm text-slate-500 mt-1">
                  Quản lý & Cài đặt
                </span>
              </button>
            </div>

            <div className="text-center mt-12">
              <p className="text-gray-500 text-sm">
                Cần nhập mã PIN để truy cập các tính năng quản lý.
              </p>
            </div>
          </>
        )}
      </div>

      <PinVerificationModal
        isOpen={showPinModal}
        onClose={() => setShowPinModal(false)}
        onSuccess={handlePinSuccess}
      />
    </div>
  );
}
