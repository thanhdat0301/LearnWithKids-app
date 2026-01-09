"use client";

interface Category {
  value: string;
  label: string;
  emoji: string;
  color: string;
}

interface CategorySelectorProps {
  categories: Category[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
}

export function CategorySelector({
  categories,
  selectedCategory,
  onSelectCategory,
}: CategorySelectorProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-bold text-gray-700 ml-1 uppercase tracking-wide">
          Chủ đề bài học
        </label>
        <span className="text-[10px] font-bold text-blue-500 bg-blue-50 px-2 py-0.5 rounded-full uppercase">
          Bắt buộc
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {categories.map((cat) => (
          <button
            key={cat.value}
            type="button" // Đảm bảo không trigger submit form
            onClick={() => onSelectCategory(cat.value)}
            className={`relative px-4 py-4 rounded-2xl font-bold border-2 transition-all duration-200 flex flex-col items-center justify-center gap-2 group ${
              selectedCategory === cat.value
                ? `${cat.color} border-current shadow-md scale-[1.02]`
                : "bg-white border-gray-100 text-gray-500 hover:border-gray-300 hover:bg-gray-50 shadow-sm"
            }`}
          >
            {/* Hiển thị Emoji lớn hơn để bé dễ nhận diện */}
            <div className="text-3xl transition-transform group-hover:scale-110 duration-200">
              {cat.emoji}
            </div>

            <div className="text-[11px] uppercase tracking-tighter">
              {cat.label}
            </div>

            {/* Dấu tích xác nhận khi được chọn */}
            {selectedCategory === cat.value && (
              <div className="absolute -top-2 -right-2 bg-blue-600 text-white w-6 h-6 rounded-full flex items-center justify-center shadow-lg border-2 border-white animate-in zoom-in duration-300">
                <svg className="w-3 h-3 fill-current" viewBox="0 0 20 20">
                  <path d="M0 11l2-2 5 5L18 3l2 2L7 18z" />
                </svg>
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
