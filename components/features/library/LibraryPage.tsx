"use client";

import { useState, useEffect } from "react";
import { Plus, Search, Filter, BookOpen, Loader2 } from "lucide-react";
import Link from "next/link";
import { apiClient } from "@/lib/api";
import { VocabularyCard } from "./components/VocabularyCard";
import { useSearchParams } from "next/navigation";

interface VocabularySet {
  id: string;
  title: string;
  description: string;
  category: string;
  wordCount: number;
  imageUrl: string;
  ageRange: string;
  assignedTo: string[];
  isCustom: boolean;
}

interface Child {
  id: string;
  name: string;
  avatar: string;
}

const categories = ["All", "Animals", "Colors", "Custom", "Other"];

export function LibraryPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  const [vocabularySets, setVocabularySets] = useState<VocabularySet[]>([]);
  const [isLoadingSets, setIsLoadingSets] = useState(true);
  const [setsError, setSetsError] = useState<string | null>(null);

  const [assignments, setAssignments] = useState<Record<string, string[]>>({});

  const [children, setChildren] = useState<Child[]>([]);
  const [isLoadingChildren, setIsLoadingChildren] = useState(true);

  useEffect(() => {
    const loadVocabularySets = async () => {
      try {
        setIsLoadingSets(true);
        setSetsError(null);

        const response = await apiClient.getAllSets();

        const sets = response.data || [];

        const transformedSets: VocabularySet[] = sets.map((set) => {
          return {
            id: set.id.toString(),
            title: set.title || "Untitled Lesson",
            description: set.description || "No description",
            category: set.category || (!set.isPublic ? "Custom" : "Other"),
            wordCount: set._count?.words || 0,
            imageUrl: set.icon,
            ageRange: "3-8",
            assignedTo: [],
            isCustom: !set.isPublic,
          };
        });

        setVocabularySets(transformedSets);
        setSelectedCategory("All");

        const assignmentsData: Record<string, string[]> = {};
        for (const set of transformedSets) {
          try {
            const studentIds = await apiClient.getAssignedStudents(
              parseInt(set.id)
            );

            // studentIds chính là mảng [1, 2, 3...]
            assignmentsData[set.id] = studentIds.map((id) => id.toString());
          } catch (err) {
            assignmentsData[set.id] = [];
          }
        }

        setAssignments(assignmentsData);
      } catch (err) {
        setSetsError(
          err instanceof Error ? err.message : "Failed to load vocabulary sets"
        );
      } finally {
        setIsLoadingSets(false);
      }
    };

    loadVocabularySets();
  }, []);

  useEffect(() => {
    const loadChildren = async () => {
      try {
        setIsLoadingChildren(true);
        const students = await apiClient.getStudents();

        const childProfiles: Child[] = students.map((student) => ({
          id: student.id.toString(),
          name: student.nickname,
          avatar: student.avatar,
        }));

        setChildren(childProfiles);
      } catch (err) {
      } finally {
        setIsLoadingChildren(false);
      }
    };

    loadChildren();
  }, []);

  const toggleAssignment = async (setId: string, childId: string) => {
    try {
      const studentId = parseInt(childId);
      const vocabularySetId = parseInt(setId);
      const current = assignments[setId] || [];
      const isCurrentlyAssigned = current.includes(childId);

      // Optimistic update
      setAssignments((prev) => {
        const updated = isCurrentlyAssigned
          ? current.filter((id) => id !== childId)
          : [...current, childId];
        return { ...prev, [setId]: updated };
      });

      // Call API
      if (isCurrentlyAssigned) {
        await apiClient.unassignSet(studentId, vocabularySetId);
      } else {
        await apiClient.assignSet(studentId, vocabularySetId);
      }
    } catch (err) {
      // Revert optimistic update on error
      setAssignments((prev) => {
        const current = prev[setId] || [];
        const reverted = current.includes(childId)
          ? current.filter((id) => id !== childId)
          : [...current, childId];
        return { ...prev, [setId]: reverted };
      });
      alert(err instanceof Error ? err.message : "Failed to update assignment");
    }
  };

  const filteredSets = vocabularySets.filter((set) => {
    if (!set || !set.title || !set.description || !set.category) return false;

    const matchesSearch =
      set.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      set.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory =
      selectedCategory === "All" || set.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6 font-parent">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Thư viện từ vựng</h1>
          <p className="text-gray-600 mt-1">
            Duyệt và gán bộ từ vựng cho trẻ em của bạn
          </p>
        </div>
        <Link href="/parent/library/create">
          <button className="flex items-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition shadow-sm">
            <Plus className="w-5 h-5" />
            <span>Tạo bài học mới</span>
          </button>
        </Link>
      </div>

      {/* Search and Filter Bar */}
      <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Tìm kiếm bài học..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0">
            <Filter className="w-5 h-5 text-gray-400 flex-shrink-0" />
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition ${
                  selectedCategory === category
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm">
          <p className="text-sm font-medium text-gray-600">Tổng số bài học</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            {vocabularySets.length}
          </p>
        </div>
        <div className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm">
          <p className="text-sm font-medium text-gray-600">Bài học tùy chỉnh</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            {vocabularySets.filter((s) => s.isCustom).length}
          </p>
        </div>
        <div className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm">
          <p className="text-sm font-medium text-gray-600">Tổng số từ</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            {vocabularySets.reduce((sum, s) => sum + s.wordCount, 0)}
          </p>
        </div>
        <div className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm">
          <p className="text-sm font-medium text-gray-600">Đã gán</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            {
              vocabularySets.filter((s) => (assignments[s.id] || []).length > 0)
                .length
            }
          </p>
        </div>
      </div>

      {/* Loading State */}
      {isLoadingSets && (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin mr-3" />
          <span className="text-lg text-gray-600">Đang tải bộ từ vựng...</span>
        </div>
      )}

      {/* Error State */}
      {setsError && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
          <p className="text-red-700 font-medium mb-2">
            Không thể tải bộ từ vựng
          </p>
          <p className="text-red-600 text-sm mb-4">{setsError}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition"
          >
            Thử lại
          </button>
        </div>
      )}

      {/* Vocabulary Cards Grid */}
      {!isLoadingSets && !setsError && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSets.map((set) => (
            <VocabularyCard
              key={set.id}
              set={set}
              childProfiles={children}
              isLoadingChildren={isLoadingChildren}
              assignments={assignments}
              onToggleAssignment={toggleAssignment}
            />
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoadingSets && !setsError && filteredSets.length === 0 && (
        <div className="bg-white rounded-xl p-12 border border-gray-200 text-center">
          <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-900 mb-2">
            Không tìm thấy bài học
          </h3>
          <p className="text-gray-600 mb-6">
            Hãy thử điều chỉnh tìm kiếm hoặc bộ lọc của bạn
          </p>
          <button
            onClick={() => {
              setSearchQuery("");
              setSelectedCategory("All");
            }}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition"
          >
            Xóa bộ lọc
          </button>
        </div>
      )}
    </div>
  );
}
