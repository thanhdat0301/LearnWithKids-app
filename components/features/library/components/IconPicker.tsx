"use client";
import { useState, useMemo } from "react";
import { X, Smile, Search, PackageOpen } from "lucide-react";

interface IconPickerProps {
  iconLibrary: string[];
  selectedIcon: string;
  onSelectIcon: (icon: string) => void;
  onClose: () => void;
}

export function IconPicker({
  iconLibrary,
  selectedIcon,
  onSelectIcon,
  onClose,
}: IconPickerProps) {
  const [searchQuery, setSearchQuery] = useState("");

  // Filter logic (Hữu ích nếu danh sách icon rất dài hoặc chứa text)
  // Lưu ý: Search emoji bằng text cần thư viện map tên, ở đây filter cơ bản
  const filteredIcons = useMemo(() => {
    if (!searchQuery) return iconLibrary;
    return iconLibrary.filter((icon) =>
      icon.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [iconLibrary, searchQuery]);

  return (
    <div className="flex flex-col w-full h-full bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-2xl">
      {/* --- HEADER --- */}
      <div className="shrink-0 px-5 py-4 border-b border-slate-100 bg-white z-10">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-indigo-50 rounded-lg text-indigo-500">
              <Smile className="w-5 h-5" />
            </div>
            <span className="text-sm font-bold text-slate-700 uppercase tracking-wider">
              Chọn biểu tượng
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 -mr-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Input */}
        <div className="relative group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
          <input
            type="text"
            placeholder="Tìm kiếm..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 transition-all placeholder:text-slate-400"
          />
        </div>
      </div>

      {/* --- GRID BODY --- */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-2 bg-slate-50/30">
        {filteredIcons.length > 0 ? (
          <div className="grid grid-cols-5 sm:grid-cols-6 gap-2">
            {filteredIcons.map((emoji, index) => {
              const isSelected = selectedIcon === emoji;
              return (
                <button
                  key={`${emoji}-${index}`}
                  type="button"
                  onClick={() => onSelectIcon(emoji)}
                  className={`
                    group relative aspect-square flex items-center justify-center 
                    text-4xl sm:text-5xl rounded-xl transition-all duration-200
                    hover:scale-105 active:scale-95 outline-none
                    ${
                      isSelected
                        ? "bg-white shadow-md ring-2 ring-indigo-500 ring-offset-2 z-10"
                        : "hover:bg-white hover:shadow-sm hover:ring-2 hover:ring-indigo-200 hover:z-10 border border-transparent"
                    }
                  `}
                >
                  <span className="transform transition-transform group-hover:scale-110 filter select-none">
                    {emoji}
                  </span>

                  {/* Indicator dot for selected */}
                  {isSelected && (
                    <span className="absolute top-1 right-1 w-2 h-2 bg-indigo-500 rounded-full ring-2 ring-white" />
                  )}
                </button>
              );
            })}
          </div>
        ) : (
          /* Empty State */
          <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-2 min-h-[200px]">
            <PackageOpen className="w-8 h-8 opacity-50" />
            <span className="text-sm font-medium">
              Không tìm thấy biểu tượng
            </span>
          </div>
        )}
      </div>

      {/* --- FOOTER --- */}
      <div className="shrink-0 px-5 py-3 bg-white border-t border-slate-100 flex justify-between items-center text-xs">
        <span className="font-semibold text-slate-500">
          Tổng cộng:{" "}
          <span className="text-indigo-600">{iconLibrary.length}</span>
        </span>
        <span className="text-slate-400">Click để chọn</span>
      </div>

      {/* Custom Scrollbar Styles (nếu chưa có trong global css) */}
      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: #cbd5e1;
          border-radius: 20px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background-color: #94a3b8;
        }
      `}</style>
    </div>
  );
}
