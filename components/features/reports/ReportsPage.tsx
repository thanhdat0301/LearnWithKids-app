"use client";

import { useState, useEffect } from "react";
import {
  Calendar,
  TrendingUp,
  BookOpen,
  Target,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { apiClient, type Student } from "@/lib/api";
import { useStudentStore } from "@/lib/store/student-store";
import { StudentReport } from "@/lib/api/types/report.types";

export function ReportsPage() {
  const { students, selectedStudent, setSelectedStudent } = useStudentStore();
  const [timeRange, setTimeRange] = useState<"today" | "week" | "month">(
    "week"
  );
  const [reportData, setReportData] = useState<StudentReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Lấy dữ liệu báo cáo khi thay đổi học sinh hoặc khoảng thời gian
  useEffect(() => {
    const fetchReport = async () => {
      if (!selectedStudent) {
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const data = await apiClient.getStudentReport(
          selectedStudent.id,
          timeRange
        );
        setReportData(data);
      } catch (err) {
        setError(
          "Không thể tải dữ liệu báo cáo. Ba mẹ vui lòng thử lại nhé! 🛠️"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchReport();
  }, [selectedStudent, timeRange]);

  const getIntensityColor = (minutes: number) => {
    if (minutes === 0) return "bg-gray-100";
    if (minutes < 15) return "bg-green-200";
    if (minutes < 30) return "bg-green-400";
    if (minutes < 45) return "bg-green-600";
    return "bg-green-800";
  };

  const formatLastAttempt = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);

    if (diffHours < 1) return "Ít hơn 1 giờ trước";
    if (diffHours < 24) return `${diffHours} giờ trước`;
    if (diffDays === 1) return "1 ngày trước";
    return `${diffDays} ngày trước`;
  };

  return (
    <div className="space-y-6 font-parent">
      {/* Tiêu đề trang */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Báo cáo học tập</h1>
        <p className="text-gray-600 mt-1 italic">
          Theo dõi tiến độ và xác định các nội dung cần hỗ trợ bé 🌟
        </p>
      </div>

      {/* Thông báo lỗi */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-700 flex items-center gap-2">
          <AlertCircle className="w-5 h-5" /> {error}
        </div>
      )}

      {/* Trạng thái đang tải */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          <span className="ml-3 mt-4 text-gray-600 font-medium italic">
            Đang chuẩn bị báo cáo cho bé... 🚀
          </span>
        </div>
      )}

      {/* Chưa chọn bé */}
      {!loading && !selectedStudent && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-8 text-center">
          <p className="text-yellow-800 font-semibold italic">
            Ba mẹ vui lòng chọn một bé để xem báo cáo học tập nhé! ✨
          </p>
        </div>
      )}

      {/* Nội dung báo cáo */}
      {!loading && selectedStudent && reportData && (
        <>
          {/* Bộ lọc */}
          <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
            <div className="flex flex-col md:flex-row gap-6">
              {/* Chọn bé */}
              <div className="flex-1">
                <label className="block text-xs font-bold text-gray-400 mb-3 uppercase tracking-wider">
                  Chọn hồ sơ của bé
                </label>
                <div className="flex gap-2 flex-wrap">
                  {students && students.length > 0 ? (
                    students.map((child: Student) => (
                      <button
                        key={child.id}
                        onClick={() => setSelectedStudent(child)}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold transition border-2 ${
                          selectedStudent?.id === child.id
                            ? "bg-blue-50 border-blue-500 text-blue-700"
                            : "bg-gray-50 border-gray-100 text-gray-700 hover:border-gray-300"
                        }`}
                      >
                        <span className="text-2xl">{child.avatar}</span>
                        <span>{child.nickname}</span>
                      </button>
                    ))
                  ) : (
                    <div className="text-sm text-gray-500 italic">
                      Chưa có hồ sơ bé nào. Ba mẹ hãy thêm bé trước nhé.
                    </div>
                  )}
                </div>
              </div>

              {/* Khoảng thời gian */}
              <div>
                <label className="block text-xs font-bold text-gray-400 mb-3 uppercase tracking-wider">
                  Khoảng thời gian
                </label>
                <div className="flex gap-2">
                  {(["today", "week", "month"] as const).map((range) => (
                    <button
                      key={range}
                      onClick={() => setTimeRange(range)}
                      className={`px-4 py-2.5 rounded-xl font-bold transition ${
                        timeRange === range
                          ? "bg-blue-600 text-white shadow-md shadow-blue-100"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      {range === "today"
                        ? "Hôm nay"
                        : range === "week"
                        ? "Tuần này"
                        : "Tháng này"}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Biểu đồ nhiệt chuỗi học tập */}
          <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Chăm chỉ & Chuỗi ngày học
                </h2>
                <p className="text-sm text-gray-500 italic">
                  Hoạt động học tập của bé trong 30 ngày qua
                </p>
              </div>
              <div className="flex items-center gap-3 px-5 py-3 bg-orange-50 border border-orange-100 rounded-2xl shadow-sm">
                <span className="text-3xl animate-bounce">🔥</span>
                <div>
                  <p className="text-[10px] text-orange-600 font-bold uppercase">
                    Chuỗi hiện tại
                  </p>
                  <p className="text-xl font-black text-orange-600">
                    {reportData.currentStreak} ngày
                  </p>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <div className="inline-flex flex-col gap-1 min-w-max">
                <div className="flex gap-1">
                  {reportData.dailyActivities &&
                  reportData.dailyActivities.length > 0 ? (
                    reportData.dailyActivities.map((day, index) => (
                      <div
                        key={index}
                        className={`w-8 h-8 rounded-md ${getIntensityColor(
                          day.minutes
                        )} hover:ring-2 hover:ring-blue-400 transition cursor-pointer relative group shadow-sm`}
                      >
                        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 hidden group-hover:block bg-gray-900 text-white text-[10px] rounded py-1 px-2 whitespace-nowrap z-10">
                          {day.date}
                          <br />
                          {day.minutes} phút học
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-sm text-gray-400 py-4 italic">
                      Chưa có dữ liệu hoạt động trong 30 ngày qua.
                    </div>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2 mt-4 text-[11px] font-bold text-gray-400 uppercase tracking-tighter">
                <span>Ít học</span>
                <div className="flex gap-1">
                  <div className="w-3 h-3 bg-gray-100 rounded"></div>
                  <div className="w-3 h-3 bg-green-200 rounded"></div>
                  <div className="w-3 h-3 bg-green-400 rounded"></div>
                  <div className="w-3 h-3 bg-green-600 rounded"></div>
                  <div className="w-3 h-3 bg-green-800 rounded"></div>
                </div>
                <span>Học nhiều</span>
              </div>
            </div>
          </div>

          {/* Thống kê từ vựng */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
              <h2 className="text-xl font-bold text-gray-900 mb-6">
                Thống kê từ vựng
              </h2>

              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                      <BookOpen className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-gray-400 uppercase">
                        Tổng số từ
                      </p>
                      <p className="text-2xl font-black text-gray-900">
                        {reportData.vocabularyStats?.total || 0}
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-bold text-gray-700">
                      Đã thuộc làu 🌟
                    </span>
                    <span className="text-sm font-black text-green-600">
                      {reportData.vocabularyStats?.mastered || 0} từ
                    </span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-3.5 shadow-inner">
                    <div
                      className="bg-green-500 h-3.5 rounded-full transition-all"
                      style={{
                        width: `${
                          reportData.vocabularyStats?.total
                            ? ((reportData.vocabularyStats.mastered || 0) /
                                reportData.vocabularyStats.total) *
                              100
                            : 0
                        }%`,
                      }}
                    ></div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-bold text-gray-700">
                      Đang rèn luyện ✍️
                    </span>
                    <span className="text-sm font-black text-yellow-600">
                      {reportData.vocabularyStats?.learning || 0} từ
                    </span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-3.5 shadow-inner">
                    <div
                      className="bg-yellow-500 h-3.5 rounded-full transition-all"
                      style={{
                        width: `${
                          reportData.vocabularyStats?.total
                            ? ((reportData.vocabularyStats.learning || 0) /
                                reportData.vocabularyStats.total) *
                              100
                            : 0
                        }%`,
                      }}
                    ></div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-bold text-gray-700">
                      Cần ôn tập thêm 🎈
                    </span>
                    <span className="text-sm font-black text-red-600">
                      {reportData.vocabularyStats?.weak || 0} từ
                    </span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-3.5 shadow-inner">
                    <div
                      className="bg-red-500 h-3.5 rounded-full transition-all"
                      style={{
                        width: `${
                          reportData.vocabularyStats?.total
                            ? ((reportData.vocabularyStats.weak || 0) /
                                reportData.vocabularyStats.total) *
                              100
                            : 0
                        }%`,
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Danh sách từ còn yếu */}
            <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    Các từ cần luyện tập thêm
                  </h2>
                  <p className="text-sm text-gray-500 italic">
                    Các từ bé {selectedStudent?.nickname || "nhà mình"} hay quên
                    nhất trong{" "}
                    {timeRange === "today"
                      ? "hôm nay"
                      : timeRange === "week"
                      ? "tuần này"
                      : "tháng này"}
                  </p>
                </div>
                <AlertCircle className="w-6 h-6 text-red-500 animate-pulse" />
              </div>

              <div className="space-y-3 max-h-80 overflow-y-auto pr-2 custom-scrollbar">
                {!reportData.weakWords || reportData.weakWords.length === 0 ? (
                  <div className="text-center py-10 text-gray-400">
                    <p className="text-lg font-bold">
                      Bé không có từ yếu nào! 🏆
                    </p>
                    <p className="text-sm mt-1">
                      Con đã rất nỗ lực, ba mẹ khen bé nhé! 🎉
                    </p>
                  </div>
                ) : (
                  reportData.weakWords.map((item, index) => (
                    <div
                      key={index}
                      className={`p-4 rounded-2xl border transition ${
                        item.status === "weak"
                          ? "bg-red-50 border-red-100"
                          : "bg-yellow-50 border-yellow-100"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="font-black text-gray-900 text-lg">
                              {item.english}
                            </p>
                            <span
                              className={`text-[10px] px-2 py-0.5 rounded-full font-black uppercase ${
                                item.status === "weak"
                                  ? "bg-red-200 text-red-700"
                                  : "bg-yellow-200 text-yellow-700"
                              }`}
                            >
                              {item.mistakes} lần sai
                            </span>
                          </div>
                          <p className="text-[11px] text-gray-400 font-bold uppercase">
                            Học lần cuối:{" "}
                            {formatLastAttempt(item.lastAttemptAt)}
                          </p>
                        </div>
                        <button className="px-4 py-2 text-xs font-bold bg-white border-2 border-gray-100 text-blue-600 rounded-xl hover:border-blue-200 transition active:scale-95 shadow-sm">
                          Luyện tập
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {reportData.weakWords && reportData.weakWords.length > 0 && (
                <button className="w-full mt-6 py-4 bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600 text-white font-bold rounded-2xl transition shadow-lg shadow-red-100 active:scale-[0.98]">
                  Cùng bé ôn tập tất cả các từ yếu ngay 🚀
                </button>
              )}
            </div>
          </div>

          {/* Các thẻ thống kê nhanh */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-100 shadow-sm">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-white rounded-lg shadow-sm">
                  <Calendar className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="font-bold text-gray-800">Ngày học tập</h3>
              </div>
              <p className="text-4xl font-black text-blue-600 mb-1">
                {reportData.studyDaysThisMonth}{" "}
                <span className="text-sm">ngày</span>
              </p>
              <p className="text-xs text-gray-500 font-bold uppercase">
                Trong tháng này
              </p>
            </div>

            <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-6 border border-green-100 shadow-sm">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-white rounded-lg shadow-sm">
                  <TrendingUp className="w-6 h-6 text-green-600" />
                </div>
                <h3 className="font-bold text-gray-800">Độ chính xác</h3>
              </div>
              <p className="text-4xl font-black text-green-600 mb-1">
                {Math.round(reportData.averageAccuracy)}%
              </p>
              <p className="text-xs text-gray-500 font-bold uppercase">
                Điểm số trung bình
              </p>
            </div>

            <div className="bg-gradient-to-br from-purple-50 to-fuchsia-50 rounded-2xl p-6 border border-purple-100 shadow-sm">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-white rounded-lg shadow-sm">
                  <Target className="w-6 h-6 text-purple-600" />
                </div>
                <h3 className="font-bold text-gray-800">Mục tiêu tuần</h3>
              </div>
              <p className="text-4xl font-black text-purple-600 mb-1">
                {Math.round(reportData.weeklyGoalProgress)}%
              </p>
              <p className="text-xs text-gray-500 font-bold uppercase">
                Tiến độ hoàn thành
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
