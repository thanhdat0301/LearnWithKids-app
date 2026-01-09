"use client";

import { useState, useEffect } from "react";
import { ArrowLeft, Plus, Loader2, Search, X, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { apiClient } from "@/lib/api";
import { WordItem } from "./components/WordItem";
import { ImageUpload } from "./components/ImageUpload";
import { AudioUpload } from "./components/AudioUpload";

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

interface ManageWordsProps {
  setId: string;
}

export function ManageWords({ setId }: ManageWordsProps) {
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lessonTitle, setLessonTitle] = useState("");
  const [lessonIcon, setLessonIcon] = useState("📚");

  const [words, setWords] = useState<Word[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);

  const [newWord, setNewWord] = useState<Word>({
    id: "",
    english: "",
    vietnamese: "",
    imageUrl: "",
    imageSource: null,
    audioUrl: "",
    audioSource: null,
  });
  const [isSavingNew, setIsSavingNew] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);

        const set = await apiClient.getSetWithWords(parseInt(setId));

        if (!set) {
          setError("Vocabulary set not found");
          return;
        }

        if (set.isSystem) {
          setError("System lessons cannot be modified");
          return;
        }

        setLessonTitle(set.title);
        setLessonIcon(set.icon);

        const apiWords = set.words || [];

        const formattedWords = apiWords.map((word) => {
          // 1. Xác định imageSource dựa trên dữ liệu API
          let imgSource: "ai" | "upload" | null = null;
          if (word.imageType === "AI_GENERATED") imgSource = "ai";
          else if (word.imageUrl) imgSource = "upload";

          // 2. Xác định audioSource dựa trên dữ liệu API
          let audSource: "tts" | "recording" | null = null;
          if (word.audioType === "TTS") audSource = "tts";
          else if (word.audioUrl) audSource = "recording";

          return {
            ...word,
            id: word.id!,
            imageSource: imgSource,
            audioSource: audSource,
          };
        });

        // Ép kiểu 'as any' để TypeScript bỏ qua các lỗi nhỏ về type compatibility
        setWords(formattedWords as any);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load data");
      } finally {
        setIsLoading(false);
      }
    };

    if (setId) {
      loadData();
    }
  }, [setId]);

  const handleAddWord = async () => {
    if (!newWord.english.trim() || !newWord.vietnamese.trim()) {
      alert("Please fill in both English and Vietnamese fields");
      return;
    }

    try {
      setIsSavingNew(true);

      // TODO: Call API
      const addedWord: Word = {
        ...newWord,
        id: Date.now().toString(),
      };
      setWords([...words, addedWord]);

      setNewWord({
        id: "",
        english: "",
        vietnamese: "",
        imageUrl: "",
        imageSource: null,
        audioUrl: "",
        audioSource: null,
      });
      setShowAddModal(false);
    } catch {
      alert("Failed to add word");
    } finally {
      setIsSavingNew(false);
    }
  };

  const handleUpdateWord = async (wordId: string) => {
    const word = words.find((w) => w.id === wordId);
    if (!word) return;

    if (!word.english.trim() || !word.vietnamese.trim()) {
      alert("Please fill in both English and Vietnamese fields");
      return;
    }

    try {
      await apiClient.updateWord(parseInt(wordId), {
        english: word.english,
        vietnamese: word.vietnamese,
        imageUrl: word.imageUrl || undefined,
        imageType:
          word.imageSource === "ai"
            ? "AI_GENERATED"
            : word.imageSource === "unsplash"
            ? "UNSPLASH"
            : word.imageUrl
            ? "UPLOAD"
            : undefined,
        audioUrl: word.audioUrl || undefined,
        audioType:
          word.audioSource === "recording"
            ? "RECORD"
            : word.audioSource === "tts"
            ? "TTS"
            : undefined,
      });

      setWords((prev) =>
        prev.map((w) => (w.id === wordId ? { ...w, isEditing: false } : w))
      );
    } catch (err) {
      alert(
        err instanceof Error
          ? err.message
          : "Failed to update word. Please try again."
      );
    }
  };

  const handleDeleteWord = async (wordId: string) => {
    if (!confirm("Are you sure you want to delete this word?")) return;

    try {
      const response = await apiClient.deleteWord(parseInt(wordId));
      setWords((prev) => prev.filter((w) => w.id !== wordId));
    } catch (err) {
      console.error("Failed to delete word:", err);
      alert(
        err instanceof Error
          ? err.message
          : "Failed to delete word. Please try again."
      );
    }
  };

  const updateWord = (
    wordId: string,
    field: keyof Word,
    value: string | boolean | null
  ) => {
    setWords((prev) =>
      prev.map((w) => (w.id === wordId ? { ...w, [field]: value } : w))
    );
  };

  const handleFileUpload = (wordId: string, file: File) => {
    const fakeUrl = URL.createObjectURL(file);
    updateWord(wordId, "imageUrl", fakeUrl);
    updateWord(wordId, "imageSource", "upload");
  };

  const generateTTS = (wordId: string, text: string) => {
    updateWord(wordId, "audioUrl", `tts_${text}`);
    updateWord(wordId, "audioSource", "tts");
  };

  const startRecording = (wordId: string) => {
    setTimeout(() => {
      updateWord(wordId, "audioUrl", `recorded_${Date.now()}`);
      updateWord(wordId, "audioSource", "recording");
    }, 2000);
  };

  const filteredWords = words.filter(
    (w) =>
      w.english.toLowerCase().includes(searchQuery.toLowerCase()) ||
      w.vietnamese.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin mr-3" />
        <span className="text-lg text-gray-600">Loading...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center max-w-2xl mx-auto mt-8">
        <p className="text-red-700 font-medium mb-2">Lỗi</p>
        <p className="text-red-600 text-sm mb-4">{error}</p>
        <button
          onClick={() => router.push("/parent/library")}
          className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition"
        >
          Quay lại Thư viện
        </button>
      </div>
    );
  }

  return (
    <div className="font-parent max-w-6xl mx-auto pb-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.back()}
            className="p-1.5 hover:bg-gray-100 rounded-lg transition"
          >
            <ArrowLeft className="w-5 h-5 text-gray-700" />
          </button>
          <div>
            <div className="flex items-center gap-2.5">
              <span className="text-3xl">{lessonIcon}</span>
              <h1 className="text-2xl font-bold text-gray-900">
                {lessonTitle}
              </h1>
            </div>
            <p className="text-gray-600 mt-0.5 text-sm">
              Quản lý từ vựng trong bài học này
            </p>
          </div>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition shadow-sm text-sm"
        >
          <Plus className="w-4 h-4" />
          Thêm từ
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-xl p-3 border border-gray-200 shadow-sm mb-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Tìm kiếm từ..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
          />
        </div>
      </div>

      {/* Stats */}
      <div className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm mb-6">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-gray-600">Tổng số từ</p>
          <p className="text-2xl font-bold text-gray-900">{words.length}</p>
        </div>
      </div>

      {/* Words List */}
      <div className="space-y-4">
        {filteredWords.length === 0 ? (
          <div className="bg-white rounded-xl p-12 border-2 border-dashed border-gray-300 text-center">
            <p className="text-gray-500 mb-4">
              {searchQuery
                ? "No words found matching your search"
                : "No words added yet"}
            </p>
            <button
              onClick={() => setShowAddModal(true)}
              className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition"
            >
              <Plus className="w-5 h-5 inline mr-2" />
              Thêm từ đầu tiên
            </button>
          </div>
        ) : (
          filteredWords.map((word) => (
            <WordItem
              key={word.id}
              word={word}
              onUpdate={updateWord}
              onSave={handleUpdateWord}
              onDelete={handleDeleteWord}
              onImageUpload={handleFileUpload}
              onGenerateTTS={generateTTS}
              onStartRecording={startRecording}
            />
          ))
        )}
      </div>

      {/* Add Word Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl p-8 w-full max-w-4xl shadow-2xl animate-in zoom-in max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Thêm từ mới</h2>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition"
              >
                <X className="w-6 h-6 text-gray-600" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Tiếng Anh <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={newWord.english}
                    onChange={(e) =>
                      setNewWord({ ...newWord, english: e.target.value })
                    }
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
                    value={newWord.vietnamese}
                    onChange={(e) =>
                      setNewWord({ ...newWord, vietnamese: e.target.value })
                    }
                    placeholder="e.g. Con mèo"
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                  />
                </div>

                <ImageUpload
                  imageUrl={newWord.imageUrl}
                  imageSource={newWord.imageSource}
                  onUpload={(file) => {
                    const url = URL.createObjectURL(file);
                    setNewWord({
                      ...newWord,
                      imageUrl: url,
                      imageSource: "upload",
                    });
                  }}
                />
              </div>

              <div>
                <AudioUpload
                  audioUrl={newWord.audioUrl}
                  audioSource={newWord.audioSource}
                  wordText={newWord.english}
                  onGenerateTTS={() => {
                    setNewWord({
                      ...newWord,
                      audioUrl: `tts_${newWord.english}`,
                      audioSource: "tts",
                    });
                  }}
                  onStartRecording={() => {
                    setTimeout(() => {
                      setNewWord({
                        ...newWord,
                        audioUrl: `recorded_${Date.now()}`,
                        audioSource: "recording",
                      });
                    }, 2000);
                  }}
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowAddModal(false)}
                disabled={isSavingNew}
                className="flex-1 py-3 border-2 border-gray-300 rounded-xl hover:bg-gray-50 font-semibold disabled:opacity-50 transition"
              >
                Hủy bỏ
              </button>
              <button
                onClick={handleAddWord}
                disabled={isSavingNew}
                className="flex-1 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 font-semibold disabled:bg-gray-400 flex items-center justify-center gap-2 transition"
              >
                {isSavingNew ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Đang thêm...
                  </>
                ) : (
                  <>
                    <Save className="w-5 h-5" />
                    Thêm từ
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
