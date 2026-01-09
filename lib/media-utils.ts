/**
 * Normalize media URLs for audio and images
 *
 * Handles various URL formats from backend:
 * - Filename only: "apple.png" → "/api/images/apple.png"
 * - Relative path: "/audio/tts-apple.mp3" → "/api/audio/tts-apple.mp3"
 * - Already proxied: "/api/audio/..." → unchanged
 * - Base64: "data:image/png;base64,..." → unchanged
 * - External URL: "http://..." → unchanged
 */
export const normalizeMediaUrl = (
  url: string | null | undefined
): string | null => {
  if (!url) {
    return null;
  }

  // If blob URL (from audio recorder), return as-is
  if (url.startsWith("blob:")) {
    return url;
  }

  // If already has /api/ prefix, return as-is
  if (url.startsWith("/api/")) {
    return url;
  }

  // If base64 or full URL, return as-is
  if (url.startsWith("data:") || url.startsWith("http")) {
    return url;
  }

  // If starts with /audio/ or /images/, add /api prefix
  if (url.startsWith("/audio/") || url.startsWith("/images/")) {
    const normalized = `/api${url}`;
    return normalized;
  }

  // If just a filename (no path), detect type and add proper prefix
  if (!url.startsWith("/")) {
    // Check if it's an audio file
    if (url.match(/\.(mp3|wav|ogg|m4a)$/i)) {
      const normalized = `/api/audio/${url}`;
      return normalized;
    }
    // Check if it's an image file
    if (url.match(/\.(jpg|jpeg|png|gif|webp|svg)$/i)) {
      const normalized = `/api/images/${url}`;
      return normalized;
    }
  }

  console.warn("⚠️ [normalizeMediaUrl] Unknown URL format:", url);
  return url;
};

/**
 * Play audio from URL with proper normalization and error handling
 */
export const playAudio = (audioUrl: string | null | undefined): void => {
  const normalizedUrl = normalizeMediaUrl(audioUrl);

  if (!normalizedUrl) {
    console.warn("⚠️ [playAudio] No valid audio URL to play:", audioUrl);
    return;
  }

  const audio = new Audio(normalizedUrl);

  audio
    .play()
    .then(() => {
      console.log("✅ [playAudio] Audio played successfully");
    })
    .catch((error) => {
      console.error("❌ [playAudio] Failed to play audio:", {
        url: normalizedUrl,
        originalUrl: audioUrl,
        error: error.message,
      });
    });
};
