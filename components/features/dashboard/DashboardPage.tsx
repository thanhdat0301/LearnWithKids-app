"use client";

import { useQuery } from "@tanstack/react-query";
import { Clock, BookOpen, Trophy, TrendingUp, AlertCircle } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useStudentStore } from "@/lib/store/student-store";
import { apiClient, RecentActivityUI } from "@/lib/api";
import {
  CategoryProgressData,
  DailyStudyTimeData,
  RecentActivity,
} from "@/lib/api/types/report.types";
import StudentAvatar from "../kids/student-avatar";

// Hàm hỗ trợ lấy màu sắc theo danh mục
const getCategoryColor = (category: string) => {
  const colors: Record<string, string> = {
    Animals: "bg-green-500",
    Colors: "bg-pink-500",
    Numbers: "bg-blue-500",
    Food: "bg-orange-500",
    Family: "bg-purple-500",
  };
  return colors[category] || "bg-blue-500";
};

// Hàm hỗ trợ dịch loại hoạt động
const getActivityScoreLabel = (
  type: "SESSION_COMPLETE" | "WORD_MASTERED" | "ACHIEVEMENT" | "STREAK"
) => {
  switch (type) {
    case "WORD_MASTERED":
      return "Thành thạo";
    case "ACHIEVEMENT":
      return "Thành tích";
    case "STREAK":
      return "Chuỗi học";
    default:
      return "Hoàn thành";
  }
};

export function DashboardPage() {
  const { selectedStudent } = useStudentStore();

  // ========================================
  // REACT QUERY HOOKS - CÁC API DASHBOARD
  // ========================================

  // Truy vấn 1: Thống kê tổng quan của bé
  const {
    data: summaryStats,
    isLoading: loadingStats,
    error: statsError,
  } = useQuery({
    queryKey: ["student-summary", selectedStudent?.id],
    queryFn: () => apiClient.getSummaryStats(selectedStudent!.id),
    enabled: !!selectedStudent?.id,
    staleTime: 5 * 60 * 1000,
  });

  // Truy vấn 2: Thời gian học hàng ngày (cho biểu đồ)
  const {
    data: dailyData,
    isLoading: loadingDaily,
    error: dailyError,
  } = useQuery({
    queryKey: ["daily-study-time", selectedStudent?.id, 7],
    queryFn: () => apiClient.getDailyStudyTime(selectedStudent!.id, 7),
    enabled: !!selectedStudent?.id,
    staleTime: 10 * 60 * 1000,
  });

  // Truy vấn 3: Tiến độ theo danh mục
  const {
    data: categoryProgress,
    isLoading: loadingCategories,
    error: categoriesError,
  } = useQuery({
    queryKey: ["category-progress", selectedStudent?.id],
    queryFn: () => apiClient.getCategoryProgress(selectedStudent!.id),
    enabled: !!selectedStudent?.id,
    staleTime: 10 * 60 * 1000,
  });

  // Truy vấn 4: Các hoạt động gần đây
  const {
    data: recentActivitiesData,
    isLoading: loadingActivities,
    error: activitiesError,
  } = useQuery({
    queryKey: ["recent-activities", selectedStudent?.id],
    queryFn: () => apiClient.getRecentActivities(selectedStudent!.id, 10),
    enabled: !!selectedStudent?.id,
    staleTime: 2 * 60 * 1000,
  });

  // ========================================
  // CÁC GIÁ TRỊ TÍNH TOÁN
  // ========================================

  const isLoading =
    loadingStats || loadingDaily || loadingCategories || loadingActivities;

  const hasError =
    statsError || dailyError || categoriesError || activitiesError;

  // Dữ liệu các thẻ thống kê
  const statsData = summaryStats
    ? [
        {
          title: "Thời gian học tuần này",
          value: `${Math.round(summaryStats.studyTimeThisWeek / 60)} phút`,
          icon: Clock,
          color: "bg-blue-50 text-blue-600",
          change:
            summaryStats.studyTimeTrend === "UP"
              ? `+${Math.round(
                  (summaryStats.studyTimeThisWeek /
                    summaryStats.totalStudyTime) *
                    100
                )}%`
              : summaryStats.studyTimeThisWeek > 0
              ? "Cố gắng lên bé!"
              : "Bắt đầu học thôi!",
          changeType:
            summaryStats.studyTimeTrend === "UP" ? "positive" : "neutral",
        },
        {
          title: "Bài học đã xong",
          value: summaryStats.totalSessions.toString(),
          icon: BookOpen,
          color: "bg-green-50 text-green-600",
          change: `+${summaryStats.sessionsThisWeek} bài tuần này`,
          changeType:
            summaryStats.sessionsThisWeek > 0 ? "positive" : "neutral",
        },
        {
          title: "Điểm trung bình",
          value: `${summaryStats.averageScore}%`,
          icon: Trophy,
          color: "bg-yellow-50 text-yellow-600",
          change:
            summaryStats.accuracyTrend === "UP"
              ? "Đang tiến bộ (+5%)"
              : summaryStats.averageScore >= 50
              ? "Rất tốt!"
              : "Luyện tập thêm nhé!",
          changeType:
            summaryStats.accuracyTrend === "UP" ? "positive" : "neutral",
        },
        {
          title: "Chuỗi ngày học",
          value: `${summaryStats.currentStreak} ngày`,
          icon: TrendingUp,
          color: "bg-purple-50 text-purple-600",
          change:
            summaryStats.currentStreak > 7
              ? "🔥 Tuyệt vời!"
              : summaryStats.currentStreak > 0
              ? "Tiếp tục duy trì!"
              : "Bắt đầu hôm nay!",
          changeType: summaryStats.currentStreak > 0 ? "positive" : "neutral",
        },
      ]
    : [];

  // Dữ liệu biểu đồ hàng tuần
  const weeklyData =
    dailyData?.dailyData.map((day: DailyStudyTimeData) => ({
      day: day.dayOfWeek,
      minutes: day.totalMinutes,
    })) || [];

  // Tiến độ học tập theo chủ đề
  const quickStats =
    categoryProgress?.categories
      .slice(0, 3)
      .map((cat: CategoryProgressData) => ({
        label:
          cat.category === "Animals"
            ? "Động vật"
            : cat.category === "Colors"
            ? "Màu sắc"
            : cat.category === "Numbers"
            ? "Chữ số"
            : cat.category === "Food"
            ? "Thức ăn"
            : cat.category,
        progress: Math.round(cat.completionRate),
        color: getCategoryColor(cat.category),
        icon: cat.icon,
      })) || [];

  // Danh sách hoạt động gần đây
  const recentActivities =
    recentActivitiesData?.activities.map((activity: RecentActivity) => ({
      id: activity.id,
      child: selectedStudent?.nickname || "Bé",
      avatar: selectedStudent?.avatar || "👤",
      activity: activity.description,
      time: activity.timeAgo,
      score: activity.session?.score
        ? `${activity.session.score}%`
        : getActivityScoreLabel(activity.type),
    })) || [];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Đang tải báo cáo... 🚀</p>
        </div>
      </div>
    );
  }

  if (!selectedStudent) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">
            Ba mẹ hãy chọn bé để xem báo cáo học tập nhé!
          </p>
        </div>
      </div>
    );
  }

  if (hasError) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <p className="text-gray-900 font-semibold mb-2">
            Không thể tải dữ liệu Dashboard
          </p>
          <p className="text-gray-600">Ba mẹ vui lòng thử tải lại trang nhé</p>
        </div>
      </div>
    );
  }

  if (!summaryStats) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">Hiện chưa có dữ liệu học tập</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Tiêu đề trang */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 font-kids">
          Tổng quan học tập
        </h1>
        <p className="text-gray-600 mt-1">
          Theo dõi tiến độ và hoạt động của bé{" "}
          <strong>{selectedStudent.nickname}</strong>
        </p>
      </div>

      {/* Các thẻ thống kê */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsData.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div
              key={index}
              className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="text-sm text-gray-600 mb-1">{stat.title}</p>
                  <p className="text-3xl font-bold text-gray-900 mb-2">
                    {stat.value}
                  </p>
                  <div className="flex items-center gap-1">
                    {stat.changeType === "positive" ? (
                      <TrendingUp className="w-4 h-4 text-green-600" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-gray-400" />
                    )}
                    <span
                      className={`text-sm ${
                        stat.changeType === "positive"
                          ? "text-green-600"
                          : "text-gray-600"
                      }`}
                    >
                      {stat.change}
                    </span>
                  </div>
                </div>
                <div className={`p-3 rounded-lg ${stat.color}`}>
                  <Icon className="w-6 h-6" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Biểu đồ và Thống kê nhanh */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Biểu đồ thời gian học */}
        <div className="lg:col-span-2 bg-white rounded-xl p-6 border border-gray-200">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-gray-900">
              Thời gian học trong tuần
            </h2>
            <p className="text-sm text-gray-600">
              Số phút bé dành để học tiếng Anh mỗi ngày
            </p>
          </div>
          {weeklyData.length > 0 ? (
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip labelFormatter={(value) => `Thứ: ${value}`} />
                  <Bar
                    dataKey="minutes"
                    name="Số phút"
                    fill="#3b82f6"
                    radius={[8, 8, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-80 flex items-center justify-center text-gray-400">
              <p>Chưa có hoạt động học tập trong tuần này</p>
            </div>
          )}
        </div>

        {/* Tiến độ theo chủ đề */}
        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <div className="flex items-center gap-2 mb-4">
            <Trophy className="w-5 h-5 text-yellow-600" />
            <h2 className="text-xl font-bold text-gray-900">Tiến độ chủ đề</h2>
          </div>
          <p className="text-sm text-gray-600 mb-6">
            Mức độ hoàn thành các nhóm từ vựng
          </p>
          {quickStats.length > 0 ? (
            <div className="space-y-4">
              {quickStats.map(
                (
                  stat: {
                    label: string;
                    progress: number;
                    color: string;
                    icon: string;
                  },
                  index: number
                ) => (
                  <div
                    key={index}
                    className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{stat.icon}</span>
                        <span className="font-medium text-gray-900">
                          {stat.label}
                        </span>
                      </div>
                      <span className="text-sm font-semibold text-gray-900">
                        {stat.progress}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`${stat.color} h-2 rounded-full transition-all`}
                        style={{ width: `${stat.progress}%` }}
                      ></div>
                    </div>
                  </div>
                )
              )}
            </div>
          ) : (
            <div className="flex items-center justify-center h-40 text-gray-400">
              <p>Chưa có dữ liệu danh mục</p>
            </div>
          )}
        </div>
      </div>

      {/* Hoạt động gần đây */}
      <div className="bg-white rounded-xl p-6 border border-gray-200">
        <h2 className="text-xl font-bold text-gray-900 mb-4">
          Hoạt động gần đây
        </h2>
        {recentActivities.length > 0 ? (
          <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
            {recentActivities.map((activity: RecentActivityUI, idx: number) => (
              <div
                key={`${activity.id}-${idx}-${activity.time}-${activity.activity}`}
                className="flex items-center justify-between p-4 hover:bg-gray-50 rounded-lg transition"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center font-bold text-blue-600">
                    <StudentAvatar
                      src={selectedStudent.avatar}
                      alt={selectedStudent.nickname}
                    />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">
                      {activity.child}
                    </p>
                    <p className="text-sm text-gray-600">{activity.activity}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">
                    {activity.score}
                  </p>
                  <p className="text-xs text-gray-500">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex items-center justify-center h-40 text-gray-400">
            <p>Chưa có hoạt động nào</p>
          </div>
        )}
      </div>

      {/* Các chỉ số bổ sung */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200">
          <h3 className="text-sm font-medium text-blue-900 mb-2">
            Tổng điểm XP đạt được
          </h3>
          <p className="text-3xl font-bold text-blue-900">
            {summaryStats.totalXpEarned.toLocaleString()}
          </p>
          <p className="text-xs text-blue-700 mt-1">
            Cấp độ {summaryStats.level} • Còn {summaryStats.nextLevelXp} XP để
            lên cấp
          </p>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-6 border border-green-200">
          <h3 className="text-sm font-medium text-green-900 mb-2">
            Từ vựng đã thuộc
          </h3>
          <p className="text-3xl font-bold text-green-900">
            {summaryStats.totalWordsMastered}
          </p>
          <p className="text-xs text-green-700 mt-1">
            Trên tổng số {summaryStats.totalUniqueWords} từ đã học
          </p>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-6 border border-purple-200">
          <h3 className="text-sm font-medium text-purple-900 mb-2">
            Chuỗi ngày chăm chỉ
          </h3>
          <p className="text-3xl font-bold text-purple-900">
            {summaryStats.currentStreak} / {summaryStats.longestStreak}
          </p>
          <p className="text-xs text-purple-700 mt-1">
            Chuỗi hiện tại / Kỷ lục (ngày)
          </p>
        </div>
      </div>
    </div>
  );
}
