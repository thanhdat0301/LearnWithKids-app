export interface ExistingWord {
  id: number;
  english: string;
  vietnamese: string;
  example?: string;
  imageUrl?: string;
  imageType?: string;
  audioUrl?: string;
  audioType?: string;
}

export interface Category {
  value: string;
  label: string;
  emoji: string;
  color: string;
}

export const CATEGORIES: Category[] = [
  {
    value: "Animals",
    label: "Animals",
    emoji: "🐾",
    color: "bg-green-50 border-green-200 text-green-700 hover:bg-green-100",
  },
  {
    value: "Colors",
    label: "Colors",
    emoji: "🎨",
    color: "bg-pink-50 border-pink-200 text-pink-700 hover:bg-pink-100",
  },
  {
    value: "Numbers",
    label: "Numbers",
    emoji: "🔢",
    color: "bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100",
  },
  {
    value: "Food",
    label: "Food",
    emoji: "🍎",
    color: "bg-orange-50 border-orange-200 text-orange-700 hover:bg-orange-100",
  },
  {
    value: "Family",
    label: "Family",
    emoji: "👨‍👩‍👧‍👦",
    color: "bg-purple-50 border-purple-200 text-purple-700 hover:bg-purple-100",
  },
  {
    value: "Body",
    label: "Body Parts",
    emoji: "👋",
    color: "bg-red-50 border-red-200 text-red-700 hover:bg-red-100",
  },
  {
    value: "Custom",
    label: "Custom",
    emoji: "⭐",
    color: "bg-yellow-50 border-yellow-200 text-yellow-700 hover:bg-yellow-100",
  },
  {
    value: "Other",
    label: "Other",
    emoji: "📦",
    color: "bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100",
  },
];

export const ICON_LIBRARY = [
  "🎮",
  "🎨",
  "🎭",
  "🎪",
  "🎯",
  "🎲",
  "🎸",
  "🎹",
  "🎺",
  "🎻",
  "🏀",
  "⚽",
  "🏈",
  "⚾",
  "🎾",
  "📚",
  "🌟",
  "🎈",
  "🎁",
  "🎄",
  "🐶",
  "🐱",
  "🐼",
  "🦁",
  "🐘",
  "🦒",
  "🦋",
  "🌸",
  "🌺",
  "🌻",
  "🍎",
  "🍌",
  "🍇",
  "🍓",
  "🍕",
  "🎂",
  "🍦",
  "🍪",
  "🚗",
  "✈️",
];
