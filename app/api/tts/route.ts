import { NextRequest, NextResponse } from "next/server";

/**
 * TTS API Endpoint
 * Generate Text-to-Speech audio from text
 *
 * Example: GET /api/tts?text=Hello&voice=female
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const text = searchParams.get("text");
    const voice = searchParams.get("voice") || "female";

    if (!text) {
      return NextResponse.json(
        { error: "Missing 'text' parameter" },
        { status: 400 }
      );
    }

    // Option A: Use browser's Speech Synthesis API (simple but requires client-side)
    // This won't work server-side, so we'll use Option B instead

    // Option B: Use external TTS service (Google, AWS, Azure, ElevenLabs, etc.)
    // For now, we'll return a simple audio URL or generate using a TTS library

    // Option C: For MVP - Redirect to external TTS service
    // Example: Use Google Translate TTS (free but unofficial)
    const ttsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&q=${encodeURIComponent(
      text
    )}&tl=en`;

    // Fetch the audio from Google TTS
    const response = await fetch(ttsUrl, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    });

    if (!response.ok) {
      throw new Error("Failed to generate TTS");
    }

    // Get audio data
    const audioBuffer = await response.arrayBuffer();

    // Return audio file
    return new NextResponse(audioBuffer, {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "public, max-age=31536000", // Cache for 1 year
      },
    });
  } catch (error) {
    console.error("TTS Error:", error);
    return NextResponse.json(
      { error: "Failed to generate TTS audio" },
      { status: 500 }
    );
  }
}
