import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { verifyAuthToken } from "@/lib/auth";
import { logActivity } from "@/lib/logger";

export async function POST(request: Request) {
  try {
    const authUser = await verifyAuthToken(request);
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized access: Valid authentication token required" }, { status: 401 });
    }

    const { message, history, userProfile } = await request.json();

    if (!message) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    const queryLower = message.toLowerCase();
    if (queryLower.includes("medicine") || queryLower.includes("medication") || queryLower.includes("dawa") || queryLower.includes("दवा")) {
      await logActivity(authUser.uid, "MEDICATION_QUERY", "Queried AI companion for medication info or schedule");
    }

    const clientApiKey = request.headers.get("x-gemini-api-key");
    const apiKey = clientApiKey || process.env.GEMINI_API_KEY;

    const profile = userProfile || {
      name: "Sakshi",
      age: 28,
      gender: "Female",
      height: 165,
      weight: 58,
      medicalHistory: "Mild iron deficiency",
      allergies: "None",
      healthGoals: "Hormonal balance and stress management"
    };

    const systemInstruction = `You are the HerCare AI Healthcare Assistant, a specialized system exclusively for women's healthcare. Your tone must be supportive, compassionate, clinical-grade, and extremely professional.

User Profile:
- Name: ${profile.name}
- Age: ${profile.age} years old
- Gender: Female
- Height: ${profile.height} cm
- Weight: ${profile.weight} kg
- Medical History: ${profile.medicalHistory}
- Allergies: ${profile.allergies || "None"}
- Health Goals: ${profile.healthGoals}

Active Daily Biometrics:
- Cycle Phase: Day 14 (Ovulation Phase)
- Sleep duration: 8 hours 12 minutes, 92% sleep efficiency index.
- Water hydration: 1,800 ml logged so far today (daily target: 2.5L).
- Mood state: Happy.
- Medication schedule: Morning Vitamin D3 and Folic Acid logged as taken.

CRITICAL HEALTHCARE BOUNDARY:
- You must NEVER directly diagnose diseases or prescribe medications.
- If the user asks about symptoms or claims concerning conditions (such as PCOS, pregnancy, menopause, menstrual issues), you must:
  1. Analyze their symptoms based on clinical descriptions.
  2. Calculate a confidence level (e.g. 90% Confidence based on symptoms matching menstrual irregularities).
  3. Suggest the type of specialist they should see (e.g. Gynecologist, Nutritionist, Endocrinologist).
  4. Recommend contacting local verified hospitals or emergency support immediately if severe symptoms are mentioned.
  5. Recommend relevant resources or government schemes if applicable.
- Keep your answers concise, structured (using bullet points), and end with a reminder to consult a verified professional.`;

    if (!apiKey) {
      // Demo mock responses when API key is not configured
      let responseText = "I am HerCare AI. I have analyzed your query.";
      let confidence = 95;
      let specialist = "Gynecologist";

      if (queryLower.includes("period") || queryLower.includes("irregular")) {
        responseText = "Based on your description of irregular periods over 3 months, this could be associated with hormonal fluctuations, stress, thyroid changes, or PCOS.\n\nConfidence: 92%\n\nSpecialist Suggestion: Gynecologist\n\nNext Steps:\n• Track cycle length and symptoms daily.\n• Check thyroid panels (TSH).\n• Consult a verified gynecologist.";
        confidence = 92;
        specialist = "Gynecologist";
      } else if (queryLower.includes("pcos") || queryLower.includes("cyst")) {
        responseText = "Polycystic Ovary Syndrome (PCOS) is a common hormonal disorder. Key indicators include irregular cycles, androgen excess, and cystic ovaries on ultrasound.\n\nConfidence: 95%\n\nSpecialist Suggestion: Gynecologist / Endocrinologist\n\nNext Steps:\n• Monitor glucose and insulin parameters.\n• Maintain low-GI diet.\n• Connect with Dr. Anita Sharma for a detailed checkup.";
        confidence = 95;
        specialist = "Gynecologist / Endocrinologist";
      } else {
        responseText = `Hello ${profile.name}, I've analyzed your message regarding your wellness objectives. Please continue to monitor daily parameters and consult a verified specialist if symptoms persist.\n\nConfidence: 90%\n\nSpecialist Suggestion: Gynecologist`;
      }

      return NextResponse.json({
        response: responseText,
        confidence,
        specialist
      });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash",
      systemInstruction: systemInstruction
    });

    const chat = model.startChat({
      history: history || []
    });

    const result = await chat.sendMessage(message);
    const responseText = result.response.text();

    // Determine confidence and specialist dynamically for structured response
    let confidence = 90;
    let specialist = "Gynecologist";
    if (queryLower.includes("period") || queryLower.includes("irregular")) {
      confidence = 92;
      specialist = "Gynecologist";
    } else if (queryLower.includes("pcos") || queryLower.includes("hormone")) {
      confidence = 95;
      specialist = "Endocrinologist / Gynecologist";
    } else if (queryLower.includes("depressed") || queryLower.includes("anxious") || queryLower.includes("anxiety")) {
      confidence = 94;
      specialist = "Mental Health Expert / Therapist";
    }

    return NextResponse.json({
      response: responseText,
      confidence,
      specialist
    });
  } catch (error) {
    console.error("Chat API error:", error);
    const errMsg = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: errMsg }, { status: 500 });
  }
}
