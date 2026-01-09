/**
 * Student Store - Zustand State Management
 *
 * Replaces localStorage with a proper state management solution
 * that automatically persists and syncs across components.
 */

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { Student } from "@/lib/api";

interface StudentStore {
  // State
  selectedStudent: Student | null;
  students: Student[];
  isLoading: boolean;

  // Actions
  setSelectedStudent: (student: Student | null) => void;
  setStudents: (students: Student[]) => void;
  setLoading: (loading: boolean) => void;
  clearStudent: () => void;
  clearAll: () => void; // ✅ NEW: Clear everything on logout

  // Selectors
  getSelectedStudentId: () => number | null;
}

export const useStudentStore = create<StudentStore>()(
  persist(
    (set, get) => ({
      // Initial State
      selectedStudent: null,
      students: [],
      isLoading: false,

      // Set selected student
      setSelectedStudent: (student) => {
        set({ selectedStudent: student });
      },

      // Set all students list
      setStudents: (students) => {
        set({ students });
      },

      // Set loading state
      setLoading: (loading) => {
        set({ isLoading: loading });
      },

      // Clear selected student
      clearStudent: () => {
        set({ selectedStudent: null });
      },

      // Clear all data (for logout)
      clearAll: () => {
        set({ selectedStudent: null, students: [], isLoading: false });
      },

      // Get selected student ID
      getSelectedStudentId: () => {
        const student = get().selectedStudent;
        return student?.id || null;
      },
    }),
    {
      name: "student-storage", // localStorage key
      storage: createJSONStorage(() => localStorage), // Use localStorage for persistence
      partialize: (state) => ({
        // Only persist selectedStudent, not students list or loading state
        selectedStudent: state.selectedStudent,
      }),
      onRehydrateStorage: () => {
        return (state, error) => {
          if (error) {
          } else {
          }
        };
      },
    }
  )
);

// Selector hooks for optimized re-renders
export const useSelectedStudent = () =>
  useStudentStore((state) => state.selectedStudent);
export const useStudents = () => useStudentStore((state) => state.students);
export const useStudentLoading = () =>
  useStudentStore((state) => state.isLoading);
export const useSelectedStudentId = () =>
  useStudentStore((state) => state.getSelectedStudentId());
