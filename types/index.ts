// Type definitions for the application

export interface Learner {
  id: string;
  name: string;
  avatar: string;
  color?: string;
  age?: number;
  progress?: number;
}

export interface MenuItem {
  label: string;
  href: string;
  icon?: string;
}

export interface GameLevel {
  id: string;
  name: string;
  difficulty: "easy" | "medium" | "hard";
  completed?: boolean;
  stars?: number;
}

export interface LessonActivity {
  id: string;
  title: string;
  description: string;
  type: "quiz" | "game" | "video" | "reading";
  duration: number;
  ageRange: [number, number];
  category: string;
  imageUrl?: string;
}

export interface ProgressReport {
  learnerId: string;
  date: string;
  activitiesCompleted: number;
  timeSpent: number;
  accuracy: number;
}
