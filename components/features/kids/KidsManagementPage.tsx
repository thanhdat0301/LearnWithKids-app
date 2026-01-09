"use client";

import { useState, useEffect } from "react";
import {
  Plus,
  Edit,
  Trash2,
  Users,
  TrendingUp,
  Loader2,
  Award,
} from "lucide-react";
import { apiClient } from "@/lib/api";
import { ChildFormModal } from "@/components/features/kids/child-form-modal";
import { cn } from "@/lib/utils";
import StudentAvatar from "@/components/features/kids/student-avatar";

interface ChildProfile {
  id: string;
  name: string;
  avatar: string;
  yearOfBirth: number;
  level: number;
  gender: "male" | "female";
}

const GENDER_LABELS = {
  male: "Nam",
  female: "Nữ",
};

const avatarLibrary = [
  "🐱",
  "🤖",
  "👸",
  "🦁",
  "🐶",
  "🦊",
  "🐼",
  "🐸",
  "🐵",
  "🦖",
  "🐨",
  "🦉",
  "🐯",
  "🐰",
  "🦋",
  "🐝",
  "🐢",
];

export function KidsManagementPage() {
  const [children, setChildren] = useState<ChildProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingChild, setEditingChild] = useState<ChildProfile | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [childToDelete, setChildToDelete] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    loadChildren();
  }, []);

  const loadChildren = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const students = await apiClient.getStudents();
      const profiles: ChildProfile[] = students.map((student) => ({
        id: student.id.toString(),
        name: student.nickname,
        avatar: student.avatar,
        yearOfBirth: student.yearOfBirth || new Date().getFullYear() - 5,
        level: student.level,
        gender: student.gender === "MALE" ? "male" : "female",
      }));
      setChildren(profiles);
    } catch (err) {
      setError("Không thể tải dữ liệu.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddNew = () => {
    setEditingChild(null);
    setIsModalOpen(true);
  };

  const handleEdit = (child: ChildProfile) => {
    setEditingChild(child);
    setIsModalOpen(true);
  };

  const handleDeleteClick = (childId: string) => {
    setChildToDelete(childId);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!childToDelete) return;
    try {
      setIsDeleting(true);
      await apiClient.deleteStudent(parseInt(childToDelete));
      await loadChildren();
      window.dispatchEvent(new Event("refreshStudents"));
      setIsDeleteModalOpen(false);
      setChildToDelete(null);
    } catch (err) {
      setError("Lỗi khi xóa.");
      setIsDeleteModalOpen(false);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSave = async (formData: FormData) => {
    try {
      setIsSubmitting(true);
      if (editingChild) {
        await apiClient.updateStudent(parseInt(editingChild.id), formData);
      } else {
        await apiClient.createStudent(formData);
      }

      await loadChildren();
      window.dispatchEvent(new Event("refreshStudents"));
      setIsModalOpen(false);
    } catch (err) {
      console.error(err);
      setError("Không thể lưu hồ sơ. Vui lòng thử lại.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 pb-10">
      {/* 1. Header & Stats giữ nguyên */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Hồ Sơ Các Bé 🌟</h1>
          <p className="text-slate-500 text-sm">
            Quản lý tài khoản học tập của con.
          </p>
        </div>
        <button
          onClick={handleAddNew}
          className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl shadow-md transition-all hover:shadow-lg"
        >
          <Plus className="w-4 h-4" />
          <span>Thêm Bé Mới</span>
        </button>
      </div>

      {!isLoading && !error && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-500">Tổng số bé</p>
              <p className="text-xl font-bold text-slate-800">
                {children.length}
              </p>
            </div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-500">Level TB</p>
              <p className="text-xl font-bold text-slate-800">
                {children.length > 0
                  ? Math.round(
                      children.reduce((sum, c) => sum + c.level, 0) /
                        children.length
                    )
                  : 0}
              </p>
            </div>
          </div>
        </div>
      )}

      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-6 h-6 text-indigo-600 animate-spin mr-2" />
          <span className="text-sm text-slate-500">Đang tải...</span>
        </div>
      )}

      {error && !isLoading && (
        <div className="bg-red-50 text-red-600 p-4 rounded-lg text-sm text-center">
          {error}
        </div>
      )}

      {/* 3. Grid Cards - ĐÃ CẬP NHẬT */}
      {!isLoading && !error && children.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-5 gap-y-8 mt-10">
          {children.map((child, index) => {
            const gradients = [
              "from-pink-400 to-rose-400",
              "from-cyan-400 to-blue-400",
              "from-amber-400 to-orange-400",
              "from-emerald-400 to-teal-400",
              "from-violet-400 to-purple-400",
            ];
            const bgGradient = gradients[index % gradients.length];
            const age = new Date().getFullYear() - child.yearOfBirth;

            // Logic kiểm tra xem avatar là URL ảnh hay Emoji

            return (
              <div
                key={child.id}
                className="group relative bg-white rounded-2xl shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 border border-slate-100 overflow-visible mt-6"
              >
                {/* Header Card */}
                <div
                  className={cn(
                    "h-24 rounded-t-2xl bg-gradient-to-r relative overflow-hidden",
                    bgGradient
                  )}
                >
                  <div className="absolute inset-0 bg-white/10" />

                  {/* Action Buttons */}
                  <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <button
                      onClick={() => handleEdit(child)}
                      className="p-1.5 bg-white/30 hover:bg-white text-white hover:text-indigo-600 rounded-lg backdrop-blur-md transition-colors"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteClick(child.id)}
                      className="p-1.5 bg-white/30 hover:bg-white text-white hover:text-red-500 rounded-lg backdrop-blur-md transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Avatar Wrapper (Đã làm to hơn) */}
                <div className="absolute top-6 left-1/2 transform -translate-x-1/2">
                  <div className="w-28 h-28 bg-white rounded-full p-1.5 shadow-lg border border-slate-50">
                    <div className="w-full h-full bg-slate-50 rounded-full flex items-center justify-center overflow-hidden relative">
                      <StudentAvatar
                        src={child.avatar}
                        alt={child.name}
                        className="text-6xl"
                      />
                    </div>

                    {/* Gender Badge */}
                    <div
                      className={cn(
                        "absolute bottom-1 right-1 w-7 h-7 rounded-full flex items-center justify-center text-white border-2 border-white shadow-sm z-10",
                        child.gender === "male" ? "bg-blue-500" : "bg-pink-500"
                      )}
                    >
                      <span className="text-xs font-bold">
                        {child.gender === "male" ? "♂" : "♀"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card Body */}
                {/* Tăng padding top (pt-16) để tránh bị avatar che mất tên */}
                <div className="pt-16 pb-5 px-5 text-center">
                  <h3 className="text-lg font-bold text-slate-800 leading-tight">
                    {child.name}
                  </h3>
                  <p className="text-xs text-slate-500 font-medium mb-4 mt-1">
                    {age} Tuổi • {child.yearOfBirth}
                  </p>

                  <div className="flex items-center justify-center gap-4 text-sm text-slate-600 mb-4 bg-slate-50 py-2 rounded-lg border border-slate-100">
                    <div className="flex items-center gap-1.5">
                      <Award className="w-4 h-4 text-indigo-500" />
                      <span className="font-semibold">Level {child.level}</span>
                    </div>
                    <div className="w-px h-4 bg-slate-300"></div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-semibold">
                        {GENDER_LABELS[child.gender]}
                      </span>
                    </div>
                  </div>

                  <div className="text-left">
                    <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                      <span>Tiến độ</span>
                      <span>{Math.round((child.level / 10) * 100)}%</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all duration-500 bg-gradient-to-r",
                          bgGradient
                        )}
                        style={{ width: `${(child.level / 10) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Add New Card Small */}
          <button
            onClick={handleAddNew}
            className="group flex flex-col items-center justify-center bg-slate-50 hover:bg-white rounded-2xl border border-dashed border-slate-300 hover:border-indigo-400 transition-all duration-200 min-h-[290px] mt-6"
          >
            <div className="w-14 h-14 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-400 group-hover:text-indigo-600 group-hover:scale-110 transition-all shadow-sm mb-3">
              <Plus className="w-7 h-7" />
            </div>
            <span className="text-sm font-semibold text-slate-500 group-hover:text-indigo-600">
              Thêm bé mới
            </span>
          </button>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !error && children.length === 0 && (
        <div className="flex flex-col items-center justify-center py-12 bg-white rounded-2xl shadow-sm border border-slate-100 text-center">
          <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center mb-4"></div>
          <h3 className="text-lg font-bold text-slate-800">Chưa có hồ sơ</h3>
          <p className="text-slate-500 text-sm mb-6">
            Thêm bé để bắt đầu học nhé!
          </p>
          <button
            onClick={handleAddNew}
            className="px-6 py-2 bg-indigo-600 text-white text-sm font-bold rounded-lg hover:bg-indigo-700 transition"
          >
            Thêm Ngay
          </button>
        </div>
      )}

      {/* Modals */}
      {isModalOpen && (
        <div className="relative z-50">
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm" />
          <div className="fixed inset-0 flex items-center justify-center p-4">
            <ChildFormModal
              child={editingChild}
              avatarLibrary={avatarLibrary}
              onSave={handleSave}
              onClose={() => setIsModalOpen(false)}
              isSubmitting={isSubmitting}
            />
          </div>
        </div>
      )}

      {isDeleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
            onClick={() => setIsDeleteModalOpen(false)}
          />
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl relative">
            <h2 className="text-lg font-bold text-slate-800 mb-2 text-center">
              Xóa hồ sơ?
            </h2>
            <p className="text-slate-500 text-sm text-center mb-6">
              Dữ liệu học tập sẽ mất vĩnh viễn.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setIsDeleteModalOpen(false)}
                className="flex-1 py-2.5 bg-slate-100 text-slate-700 font-semibold rounded-lg text-sm hover:bg-slate-200"
              >
                Hủy
              </button>
              <button
                onClick={confirmDelete}
                className="flex-1 py-2.5 bg-red-500 text-white font-semibold rounded-lg text-sm hover:bg-red-600"
              >
                Xóa
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
