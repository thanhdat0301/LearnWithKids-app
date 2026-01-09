"use client";

import { Edit2, Trash2, Save, X } from "lucide-react";
import { ImageUpload } from "./ImageUpload";
import { AudioUpload } from "./AudioUpload";

interface Word {
  id: string;
  english: string;
  vietnamese: string;
  imageUrl: string;
  imageSource: "upload" | "unsplash" | "ai" | null;
  audioUrl: string;
  audioSource: "tts" | "recording" | null;
  isEditing?: boolean;
}

interface WordItemProps {
  word: Word;
  onUpdate: (
    wordId: string,
    field: keyof Word,
    value: string | boolean | null
  ) => void;
  onSave: (wordId: string) => void;
  onDelete: (wordId: string) => void;
  onImageUpload: (wordId: string, file: File) => void;
  onGenerateTTS: (wordId: string, text: string) => void;
  onStartRecording: (wordId: string) => void;
}

export function WordItem({
  word,
  onUpdate,
  onSave,
  onDelete,
  onImageUpload,
  onGenerateTTS,
  onStartRecording,
}: WordItemProps) {
  if (word.isEditing) {
    return (
      <div className="bg-white border-2 border-blue-200 rounded-xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-900">Chỉnh sửa từ</h3>
          <div className="flex gap-2">
            <button
              onClick={() => onSave(word.id)}
              className="px-4 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              Lưu
            </button>
            <button
              onClick={() => onUpdate(word.id, "isEditing", false)}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition flex items-center gap-2"
            >
              <X className="w-4 h-4" />
              Hủy
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Tiếng Anh <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={word.english}
                onChange={(e) => onUpdate(word.id, "english", e.target.value)}
                placeholder="e.g. Cat"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Tiếng Việt <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={word.vietnamese}
                onChange={(e) =>
                  onUpdate(word.id, "vietnamese", e.target.value)
                }
                placeholder="e.g. Con mèo"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
              />
            </div>

            <ImageUpload
              imageUrl={word.imageUrl}
              imageSource={word.imageSource}
              onUpload={(file) => onImageUpload(word.id, file)}
            />
          </div>

          <div>
            <AudioUpload
              audioUrl={word.audioUrl}
              audioSource={word.audioSource}
              wordText={word.english}
              onGenerateTTS={() => onGenerateTTS(word.id, word.english)}
              onStartRecording={() => onStartRecording(word.id)}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border-2 border-gray-200 rounded-xl p-5 hover:shadow-md transition-all group">
      <div className="flex items-start gap-4">
        {/* Image */}
        <div className="flex-shrink-0">
          {word.imageUrl ? (
            <div className="relative">
              <img
                src={word.imageUrl}
                alt={word.english}
                className="w-24 h-24 object-cover rounded-lg border-2 border-gray-200"
              />
              {word.imageSource && (
                <div className="absolute -top-2 -right-2 px-2 py-0.5 bg-blue-600 text-white text-xs rounded-full font-semibold">
                  {word.imageSource === "ai"
                    ? "AI"
                    : word.imageSource === "unsplash"
                    ? "📷"
                    : "📤"}
                </div>
              )}
            </div>
          ) : (
            <div className="w-24 h-24 bg-gray-100 rounded-lg border-2 border-gray-300 border-dashed flex items-center justify-center text-gray-400">
              Không có hình ảnh
            </div>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between mb-2">
            <div className="flex-1">
              <h3 className="text-lg font-bold text-gray-900 mb-1">
                {word.english}
              </h3>
              <p className="text-gray-600">{word.vietnamese}</p>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={() => onUpdate(word.id, "isEditing", true)}
                className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition"
                title="Edit"
              >
                <Edit2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => onDelete(word.id)}
                className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition"
                title="Delete"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Audio Badge */}
          {word.audioUrl && (
            <div className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
              {word.audioSource === "tts" ? "🔊 TTS" : "🎤 Recorded"}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
