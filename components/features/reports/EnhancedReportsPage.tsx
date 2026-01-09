"use client";

import { useState, useEffect } from "react";
import {
  BookOpen,
  TrendingUp,
  Award,
  AlertCircle,
  Calendar,
  Clock,
  Target,
  Flame,
  Mic,
  Headphones,
  Eye,
  Brain,
} from "lucide-react";
import {
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { useStudentStore } from "@/lib/store/student-store";
import { apiClient } from "@/lib/api";
import type { Student } from "@/lib/api";
import {
  OverviewStats,
  ProgressOverTime,
  SkillBreakdown,
  StudyActivityHeatmap,
  WordsAnalysis,
} from "@/lib/api/types/report.types";
import StudentAvatar from "../kids/student-avatar";

export function EnhancedReportsPage() {
  const { students, selectedStudent, setSelectedStudent } = useStudentStore();
  const [timeRange, setTimeRange] = useState<"week" | "month" | "all">("week");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Trạng thái dữ liệu báo cáo
  const [overviewStats, setOverviewStats] = useState<OverviewStats | null>(
    null
  );
  const [skillBreakdown, setSkillBreakdown] = useState<SkillBreakdown | null>(
    null
  );
  const [progressData, setProgressData] = useState<ProgressOverTime | null>(
    null
  );
  const [wordsAnalysis, setWordsAnalysis] = useState<WordsAnalysis | null>(
    null
  );
  const [heatmapData, setHeatmapData] = useState<StudyActivityHeatmap | null>(
    null
  );

  useEffect(() => {
    const fetchData = async () => {
      if (!selectedStudent) {
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const endDate = new Date();
        const startDate = new Date();

        if (timeRange === "week") {
          startDate.setDate(endDate.getDate() - 7);
        } else if (timeRange === "month") {
          startDate.setDate(endDate.getDate() - 30);
        } else {
          startDate.setDate(endDate.getDate() - 90);
        }

        const formatDate = (date: Date): string => {
          const year = date.getFullYear();
          const month = String(date.getMonth() + 1).padStart(2, "0");
          const day = String(date.getDate()).padStart(2, "0");
          return `${year}-${month}-${day}`;
        };

        const startDateStr = formatDate(startDate);
        const endDateStr = formatDate(endDate);

        const results = await Promise.allSettled([
          apiClient.getOverviewStats(selectedStudent.id, timeRange),
          apiClient.getSkillBreakdown(selectedStudent.id, timeRange),
          apiClient.getProgressOverTime(
            selectedStudent.id,
            startDateStr,
            endDateStr
          ),
          apiClient.getWordsAnalysis(selectedStudent.id, timeRange, 10),
          apiClient.getStudyHeatmap(selectedStudent.id, 90),
        ]);

        const [
          overviewResult,
          skillsResult,
          progressResult,
          wordsResult,
          heatmapResult,
        ] = results;

        if (overviewResult.status === "fulfilled")
          setOverviewStats(overviewResult.value);
        if (skillsResult.status === "fulfilled")
          setSkillBreakdown(skillsResult.value);
        if (progressResult.status === "fulfilled")
          setProgressData(progressResult.value);
        if (wordsResult.status === "fulfilled")
          setWordsAnalysis(wordsResult.value);
        if (heatmapResult.status === "fulfilled")
          setHeatmapData(heatmapResult.value);

        const allFailed = results.every((r) => r.status === "rejected");
        if (allFailed)
          throw new Error(
            "Không thể kết nối với máy chủ. Ba mẹ kiểm tra lại mạng nhé."
          );
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Đã có lỗi xảy ra khi tải báo cáo."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [selectedStudent, timeRange]);

  if (!selectedStudent) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6 text-center">
          <AlertCircle className="w-12 h-12 text-yellow-600 mx-auto mb-3" />
          <p className="text-yellow-800 font-semibold italic">
            Ba mẹ hãy chọn một bé để xem báo cáo học tập nhé! ✨
          </p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex flex-col items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <span className="ml-3 mt-4 text-gray-600 font-medium italic">
            Đang chuẩn bị báo cáo cho bé... 🚀
          </span>
        </div>
      </div>
    );
  }

  const radarData = skillBreakdown
    ? [
        {
          skill: "Phát âm",
          score: skillBreakdown.pronunciation,
          fullMark: 100,
        },
        { skill: "Từ vựng", score: skillBreakdown.vocabulary, fullMark: 100 },
        { skill: "Nghe", score: skillBreakdown.listening, fullMark: 100 },
        { skill: "Đọc", score: skillBreakdown.reading, fullMark: 100 },
      ]
    : [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Báo cáo tiến độ học tập
          </h1>
          <p className="text-gray-600 mt-1 italic">
            Theo dõi hành trình của bé {selectedStudent.nickname} và hỗ trợ bé
            kịp thời ba mẹ nhé!
          </p>
        </div>

        <div className="flex gap-2">
          {students.map((student: Student) => (
            <button
              key={student.id}
              onClick={() => setSelectedStudent(student)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition border-2 ${
                selectedStudent?.id === student.id
                  ? "bg-blue-50 border-blue-500 text-blue-700"
                  : "bg-gray-50 border-gray-200 text-gray-700 hover:border-gray-300"
              }`}
            >
              <StudentAvatar
                src={student.avatar}
                alt={student.nickname}
                className="w-8 h-8"
              />
              <span>{student.nickname}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Time Range Filter */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
        <div className="flex gap-2">
          {(["week", "month", "all"] as const).map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-6 py-2 rounded-lg font-bold transition ${
                timeRange === range
                  ? "bg-blue-600 text-white shadow-md"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {range === "week"
                ? "Tuần này"
                : range === "month"
                ? "Tháng này"
                : "Tất cả"}
            </button>
          ))}
        </div>
      </div>

      {/* Overview Stats */}
      {overviewStats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white shadow-lg">
            <div className="flex items-center justify-between mb-2">
              <BookOpen className="w-8 h-8" />
              <div className="text-right">
                <p className="text-blue-100 text-xs font-bold">Từ đã thuộc</p>
                <p className="text-3xl font-bold">
                  {overviewStats.totalWordsLearned}
                </p>
              </div>
            </div>
            <div className="mt-3 pt-3 border-t border-blue-400/50">
              <p className="text-xs text-blue-100 italic">
                {overviewStats.totalWordsInProgress} từ đang rèn luyện
              </p>
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white shadow-lg">
            <div className="flex items-center justify-between mb-2">
              <Clock className="w-8 h-8" />
              <div className="text-right">
                <p className="text-purple-100 text-xs font-bold">
                  Thời gian học
                </p>
                <p className="text-3xl font-bold">
                  {overviewStats.totalStudyMinutes}
                  <span className="text-lg ml-1">phút</span>
                </p>
              </div>
            </div>
            <div className="mt-3 pt-3 border-t border-purple-400/50">
              <p className="text-xs text-purple-100 italic">
                TB {overviewStats.averageMinutesPerDay} phút/ngày
              </p>
            </div>
          </div>

          <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl p-6 text-white shadow-lg">
            <div className="flex items-center justify-between mb-2">
              <Flame className="w-8 h-8" />
              <div className="text-right">
                <p className="text-orange-100 text-xs font-bold">
                  Chuỗi ngày học
                </p>
                <p className="text-3xl font-bold">
                  {overviewStats.currentStreak}
                  <span className="text-lg ml-1">ngày</span>
                </p>
              </div>
            </div>
            <div className="mt-3 pt-3 border-t border-orange-400/50">
              <p className="text-xs text-orange-100 italic">
                Kỷ lục: {overviewStats.longestStreak} ngày 🏆
              </p>
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-6 text-white shadow-lg">
            <div className="flex items-center justify-between mb-2">
              <Target className="w-8 h-8" />
              <div className="text-right">
                <p className="text-green-100 text-xs font-bold">
                  Tỉ lệ hoàn thành
                </p>
                <p className="text-3xl font-bold">
                  {overviewStats.completionRate}
                  <span className="text-lg ml-1">%</span>
                </p>
              </div>
            </div>
            <div className="mt-3 pt-3 border-t border-green-400/50">
              <p className="text-xs text-green-100 italic">
                {overviewStats.studyDaysCount} ngày chăm chỉ
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Skill Breakdown */}
      {skillBreakdown && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <TrendingUp className="w-6 h-6 text-blue-600" />
              Phân tích kỹ năng của bé
            </h2>
            <p className="text-gray-600 mt-1 italic">
              Khám phá thế mạnh của bé qua các kỹ năng khác nhau
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="flex items-center justify-center">
              <ResponsiveContainer width="100%" height={300}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#e5e7eb" />
                  <PolarAngleAxis
                    dataKey="skill"
                    tick={{ fill: "#6b7280", fontSize: 13, fontWeight: "bold" }}
                  />
                  <PolarRadiusAxis angle={90} domain={[0, 100]} tick={false} />
                  <Radar
                    name="Điểm số"
                    dataKey="score"
                    stroke="#3b82f6"
                    fill="#3b82f6"
                    fillOpacity={0.6}
                  />
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-4 flex flex-col justify-center">
              {/* Pronunciation */}
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Mic className="w-6 h-6 text-blue-600" />
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-gray-900 text-sm uppercase">
                      Phát âm
                    </span>
                    <span className="text-sm font-bold text-blue-600">
                      {skillBreakdown.pronunciation}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2.5 shadow-inner">
                    <div
                      className="bg-blue-600 h-2.5 rounded-full transition-all"
                      style={{ width: `${skillBreakdown.pronunciation}%` }}
                    ></div>
                  </div>
                </div>
              </div>
              {/* Vocabulary */}
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <Brain className="w-6 h-6 text-green-600" />
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-gray-900 text-sm uppercase">
                      Từ vựng
                    </span>
                    <span className="text-sm font-bold text-green-600">
                      {skillBreakdown.vocabulary}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2.5 shadow-inner">
                    <div
                      className="bg-green-600 h-2.5 rounded-full transition-all"
                      style={{ width: `${skillBreakdown.vocabulary}%` }}
                    ></div>
                  </div>
                </div>
              </div>
              {/* Listening */}
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Headphones className="w-6 h-6 text-purple-600" />
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-gray-900 text-sm uppercase">
                      Nghe hiểu
                    </span>
                    <span className="text-sm font-bold text-purple-600">
                      {skillBreakdown.listening}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2.5 shadow-inner">
                    <div
                      className="bg-purple-600 h-2.5 rounded-full transition-all"
                      style={{ width: `${skillBreakdown.listening}%` }}
                    ></div>
                  </div>
                </div>
              </div>
              {/* Reading */}
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                  <Eye className="w-6 h-6 text-orange-600" />
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-gray-900 text-sm uppercase">
                      Đọc hiểu
                    </span>
                    <span className="text-sm font-bold text-orange-600">
                      {skillBreakdown.reading}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2.5 shadow-inner">
                    <div
                      className="bg-orange-600 h-2.5 rounded-full transition-all"
                      style={{ width: `${skillBreakdown.reading}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Progress Over Time Chart */}
      {progressData && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <Calendar className="w-6 h-6 text-green-600" />
              Biểu đồ tiến độ theo thời gian
            </h2>
            <p className="text-gray-600 mt-1 italic">
              Xu hướng phát triển kỹ năng mỗi ngày của bé
            </p>
          </div>

          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={progressData.dailyProgress}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis
                dataKey="date"
                tick={{ fill: "#6b7280", fontSize: 12 }}
                tickFormatter={(val) => {
                  const date = new Date(val);
                  return `${date.getDate()}/${date.getMonth() + 1}`;
                }}
              />
              <YAxis
                tick={{ fill: "#6b7280", fontSize: 12 }}
                domain={[0, 100]}
              />
              <Tooltip
                labelFormatter={(label) =>
                  `Ngày ${new Date(label).toLocaleDateString("vi-VN")}`
                }
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="pronunciationScore"
                stroke="#3b82f6"
                strokeWidth={3}
                name="Phát âm"
                dot={{ r: 4 }}
              />
              <Line
                type="monotone"
                dataKey="vocabularyScore"
                stroke="#10b981"
                strokeWidth={3}
                name="Từ vựng"
                dot={{ r: 4 }}
              />
              <Line
                type="monotone"
                dataKey="listeningScore"
                stroke="#8b5cf6"
                strokeWidth={3}
                name="Nghe"
                dot={{ r: 4 }}
              />
              <Line
                type="monotone"
                dataKey="readingScore"
                stroke="#f59e0b"
                strokeWidth={3}
                name="Đọc"
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Mastered vs Weak Words Analysis */}
      {wordsAnalysis && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-8">
          {/* Mastered Words */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <Award className="w-5 h-5 text-green-600" />
                Từ bé đã thuộc làu
              </h2>
              <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-tight">
                {wordsAnalysis.masteredCount} từ xuất sắc
              </span>
            </div>
            <p className="text-gray-500 text-xs mb-4 italic">
              Các từ bé đạt điểm trung bình cực cao (&gt; 90%) 🌟
            </p>
            <div className="space-y-2 max-h-96 overflow-y-auto pr-2 custom-scrollbar">
              {wordsAnalysis.masteredWords.slice(0, 10).map((word) => (
                <div
                  key={word.wordId}
                  className="flex items-center gap-3 p-3 bg-green-50 rounded-xl border border-green-100"
                >
                  <div className="flex-1">
                    <p className="font-bold text-gray-900">{word.english}</p>
                    <p className="text-xs text-gray-500">{word.vietnamese}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-green-600">
                      {word.averageScore}%
                    </p>
                    <p className="text-[10px] text-gray-400 font-bold uppercase">
                      {word.consecutiveCorrect}✓ đúng liên tiếp
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Weak Words */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-orange-600" />
                Cần ôn tập thêm
              </h2>
              <span className="bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-tight">
                {wordsAnalysis.weakWordsCount} từ cần giúp đỡ
              </span>
            </div>
            <p className="text-gray-500 text-xs mb-4 italic">
              Các từ bé thường nhầm lẫn, cần ba mẹ cổ vũ thêm 🎈
            </p>
            <div className="space-y-2 max-h-96 overflow-y-auto pr-2 custom-scrollbar">
              {wordsAnalysis.weakWords.map((word) => (
                <div
                  key={word.wordId}
                  className="flex items-center gap-3 p-3 bg-orange-50 rounded-xl border border-orange-100"
                >
                  <div className="flex-1">
                    <p className="font-bold text-gray-900">{word.english}</p>
                    <p className="text-xs text-gray-500">{word.vietnamese}</p>
                    <p className="text-[11px] text-orange-600 mt-1 font-semibold italic">
                      💡 Gợi ý: {word.recommendedPractice}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-orange-600">
                      {word.averageScore}%
                    </p>
                    <p className="text-[10px] text-gray-400 font-bold uppercase">
                      {word.wrongCount}/{word.totalAttempts} lần sai
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
