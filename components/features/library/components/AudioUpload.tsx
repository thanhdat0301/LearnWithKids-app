"use client";

import { Mic, Volume2, Loader2 } from "lucide-react";
import { useState } from "react";

interface AudioUploadProps {
  audioUrl: string;
  audioSource: "tts" | "recording" | null;
  wordText: string;
  onGenerateTTS: () => void;
  onStartRecording: () => void;
  onPlayAudio?: () => void;
  isRecording?: boolean;
  isGenerating?: boolean;
}

export function AudioUpload({
  audioUrl,
  audioSource,
  wordText,
  onGenerateTTS,
  onStartRecording,
  onPlayAudio,
  isRecording = false,
  isGenerating = false,
}: AudioUploadProps) {
  const [isPlaying, setIsPlaying] = useState(false);

  const handlePlay = () => {
    if (onPlayAudio) {
      onPlayAudio();
    }
    setIsPlaying(true);
    setTimeout(() => setIsPlaying(false), 2000);
  };

  return (
    <div>
      <label className="block text-sm font-bold text-gray-700 mb-2">
        Âm thanh
      </label>

      {audioUrl ? (
        <div className="space-y-2">
          <div className="flex items-center gap-2 p-3 bg-green-50 border-2 border-green-200 rounded-lg">
            <Volume2 className="w-5 h-5 text-green-600" />
            <span className="text-sm text-green-700 font-medium flex-1">
              {audioSource === "tts" ? "TTS Audio" : "Recorded Audio"}
            </span>
            <button
              type="button"
              onClick={handlePlay}
              disabled={isPlaying}
              className="px-3 py-1 bg-green-600 text-white rounded text-sm font-semibold hover:bg-green-700 disabled:bg-gray-400 transition"
            >
              {isPlaying ? "Playing..." : "Play"}
            </button>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onGenerateTTS}
              disabled={isGenerating}
              className="flex-1 px-3 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:bg-gray-400 transition flex items-center justify-center gap-2"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4" />
                  Regenerate TTS
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onStartRecording}
              disabled={isRecording}
              className="flex-1 px-3 py-2 bg-red-600 text-white rounded-lg text-sm font-semibold hover:bg-red-700 disabled:bg-gray-400 transition flex items-center justify-center gap-2"
            >
              {isRecording ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Recording...
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4" />
                  Re-record
                </>
              )}
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <button
            type="button"
            onClick={onGenerateTTS}
            disabled={isGenerating || !wordText.trim()}
            className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition flex items-center justify-center gap-2"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Generating TTS...
              </>
            ) : (
              <>
                <Volume2 className="w-5 h-5" />
                Generate TTS Audio
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onStartRecording}
            disabled={isRecording}
            className="w-full px-4 py-3 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition flex items-center justify-center gap-2"
          >
            {isRecording ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Recording...
              </>
            ) : (
              <>
                <Mic className="w-5 h-5" />
                Record Audio
              </>
            )}
          </button>
          {!wordText.trim() && (
            <p className="text-xs text-gray-500 text-center">
              Enter a word to generate audio
            </p>
          )}
        </div>
      )}
    </div>
  );
}
