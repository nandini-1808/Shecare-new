import { NextResponse } from "next/server";
import { verifyAuthToken } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    try {
      await verifyAuthToken(request);
    } catch {
      // Allow demo/guest users
    }

    const { text, lang = "en-IN", speaker = "kavya", pace = 0.9 } = await request.json();

    if (!text || !text.trim()) {
      return NextResponse.json({ error: "Text parameter is required" }, { status: 400 });
    }

    const sarvamApiKey = process.env.SARVAM_API_KEY || "sk_8xi51oql_AvAOygwJfy8UOmp2RAccoLwf";

    const targetLang = lang === "hi" || lang.startsWith("hi") ? "hi-IN" : "en-IN";
    // Soft & Simple Indian female voice defaults to 'kavya', or 'neha' for Hindi
    const selectedSpeaker = speaker || (targetLang === "hi-IN" ? "neha" : "kavya");

    // Select model based on speaker compatibility
    const v2Speakers = ["anushka", "manisha", "vidya"];
    const selectedModel = v2Speakers.includes(selectedSpeaker.toLowerCase()) ? "bulbul:v2" : "bulbul:v3";

    console.log(`[Sarvam AI] Voice synthesis: "${text.substring(0, 40)}..." Lang: ${targetLang}, Speaker: ${selectedSpeaker}, Model: ${selectedModel}, Pace: ${pace}`);

    const response = await fetch("https://api.sarvam.ai/text-to-speech", {
      method: "POST",
      headers: {
        "api-subscription-key": sarvamApiKey,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        inputs: [text],
        target_language_code: targetLang,
        speaker: selectedSpeaker,
        model: selectedModel,
        pitch: 0,
        pace: typeof pace === "number" ? pace : 0.9,
        loudness: 1.5,
        speech_sample_rate: 22050,
        enable_preprocessing: true
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      console.warn("Sarvam AI TTS API error:", errText);
      return NextResponse.json(
        { error: `Sarvam AI API error: ${response.status}`, details: errText, fallback: true },
        { status: 200 }
      );
    }

    const data = await response.json();
    if (!data.audios || data.audios.length === 0) {
      return NextResponse.json({ error: "No audio returned from Sarvam AI", fallback: true }, { status: 200 });
    }

    return NextResponse.json({ 
      audio: data.audios[0], 
      speaker: selectedSpeaker, 
      provider: `Sarvam AI (${selectedSpeaker} - Simple Indian Female Voice)` 
    });
  } catch (error: unknown) {
    console.error("Error in /api/tts:", error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: "Internal Error", details: errorMessage, fallback: true }, { status: 200 });
  }
}
