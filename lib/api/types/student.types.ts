export interface Student {
  id: number;
  nickname: string;
  avatar: string;
  level: number;
  xp: number;
  streak: number;
  gender: "MALE" | "FEMALE" | null;
  yearOfBirth: number | null;
  voicePreference: "MALE" | "FEMALE" | null;
}

export interface RecentActivityUI {
  id: number;
  avatar: string;
  child: string; // Tên học sinh
  activity: string; // Mô tả hoạt động (VD: "Hoàn thành bài học...")
  score: string; // Điểm số (VD: "9/10" hoặc "100 XP")
  time: string; // Thời gian (VD: "2 giờ trước")
}
