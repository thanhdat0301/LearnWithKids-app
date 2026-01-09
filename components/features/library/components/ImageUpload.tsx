"use client";

import { Upload, Loader2 } from "lucide-react";
import { useState } from "react";

interface ImageUploadProps {
  imageUrl: string;
  imageSource: "upload" | "unsplash" | "ai" | null;
  onUpload: (file: File) => void;
  onGenerateAI?: () => void;
  onSearchUnsplash?: () => void;
  isUploading?: boolean;
}

export function ImageUpload({
  imageUrl,
  imageSource,
  onUpload,
  onGenerateAI,
  onSearchUnsplash,
  isUploading = false,
}: ImageUploadProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("image/")) {
      onUpload(file);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUpload(file);
    }
  };

  return (
    <div>
      <label className="block text-sm font-bold text-gray-700 mb-2">
        Image
      </label>

      {imageUrl ? (
        <div className="relative group">
          <div className="relative">
            <img
              src={imageUrl}
              alt="Word"
              className="w-full h-40 object-cover rounded-lg border-2 border-gray-200"
            />
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
              <label className="cursor-pointer px-4 py-2 bg-white text-gray-900 rounded-lg font-semibold hover:bg-gray-100 transition">
                <Upload className="w-4 h-4 inline mr-2" />
                Thay đổi
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </label>
            </div>
          </div>
          {imageSource && (
            <div className="absolute top-2 right-2 px-2 py-1 bg-black/70 text-white text-xs rounded">
              {imageSource === "ai"
                ? "AI"
                : imageSource === "unsplash"
                ? "Unsplash"
                : "Uploaded"}
            </div>
          )}
        </div>
      ) : (
        <div
          onDrop={handleDrop}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          className={`border-2 border-dashed rounded-lg p-6 text-center transition ${
            isDragging
              ? "border-blue-500 bg-blue-50"
              : "border-gray-300 hover:border-gray-400"
          }`}
        >
          {isUploading ? (
            <div className="flex flex-col items-center">
              <Loader2 className="w-8 h-8 text-blue-600 animate-spin mb-2" />
              <p className="text-sm text-gray-600">Đang tải lên...</p>
            </div>
          ) : (
            <>
              <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-600 mb-4">
                Kéo và thả hoặc nhấp để tải lên
              </p>
              <div className="flex flex-col gap-2">
                <label className="cursor-pointer px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition inline-block">
                  Tải lên hình ảnh
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                </label>
                {onGenerateAI && (
                  <button
                    type="button"
                    onClick={onGenerateAI}
                    className="px-4 py-2 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 transition"
                  >
                    Tạo bằng AI
                  </button>
                )}
                {onSearchUnsplash && (
                  <button
                    type="button"
                    onClick={onSearchUnsplash}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition"
                  >
                    Tìm kiếm
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
