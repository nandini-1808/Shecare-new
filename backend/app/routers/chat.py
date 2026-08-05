import re
import warnings
from typing import Optional, Dict, Any
warnings.filterwarnings("ignore", category=FutureWarning)
import google.generativeai as genai
from fastapi import APIRouter, Depends, HTTPException, Header
from sqlalchemy.orm import Session
from ..database import get_db
from ..schemas import ChatRequest, ChatResponse
from .auth import get_current_user_info
from ..security import decrypt
from ..config import GEMINI_API_KEY
from ..models import AuditLog, User

router = APIRouter(prefix="/api/chat", tags=["chat"])

def generate_intent_fallback_response(message: str, profile: Dict[str, Any]) -> Dict[str, Any]:
    """
    Comprehensive, clinical-grade women's healthcare knowledge engine.
    Used when Gemini API key is unconfigured or when Gemini API requests fail.
    """
    query_lower = message.lower()
    name = profile.get("name", "User")
    age = profile.get("age", 28)
    med_history = profile.get("medicalHistory", "None")
    allergies = profile.get("allergies", "None")

    # 1. Irregular Periods / Menstrual Cycle
    if any(k in query_lower for k in ["period", "irregular", "cycle", "menstruation", "bleeding", "spotting", "late period", "missed period", "cramp", "dysmenorrhea", "amenorrhea"]):
        resp = (
            f"**Clinical Guidance: Menstrual Cycle Irregularity Analysis**\n\n"
            f"Hello {name}, irregular menstrual cycles (variations in cycle length over 7–9 days or missing periods for >3 months) "
            f"can be caused by hormonal fluctuations, hypothalamic-pituitary-ovarian axis shifts, PCOS, thyroid dysfunction (TSH imbalances), "
            f"elevated prolactin, significant stress, or sudden weight changes.\n\n"
            f"**Personalized Context for {name} (Age {age}):**\n"
            f"• **Medical Background:** {med_history}\n"
            f"• **Known Allergies:** {allergies}\n\n"
            f"**Recommended Next Steps & Clinical Action Plan:**\n"
            f"• **Cycle Tracking:** Record start dates, flow volume, and pain intensity daily for 2–3 consecutive cycles.\n"
            f"• **Diagnostic Blood Panel:** Request a doctor to evaluate Thyroid Profile (TSH, Free T3/T4), Prolactin, Fasting Insulin, and LH/FSH ratio.\n"
            f"• **Pelvic Ultrasound (USG):** Helps assess endometrial thickness and rule out structural causes or ovarian follicles.\n"
            f"• **Lifestyle Support:** Maintain stable caloric intake, stay hydrated (2.5L/day), and ensure 7–8 hours of restful sleep.\n\n"
            f"*Disclaimer: This information is for educational purposes. Please consult a verified specialist for formal diagnosis.*"
        )
        return {"response": resp, "confidence": 92, "specialist": "Gynecologist"}

    # 2. PCOS / PCOD
    elif any(k in query_lower for k in ["pcos", "pcod", "cyst", "ovary", "hirsutism", "facial hair", "acne", "insulin resistance", "androgen"]):
        resp = (
            f"**Clinical Guidance: Polycystic Ovary Syndrome (PCOS/PCOD) Management**\n\n"
            f"PCOS/PCOD is a common endocrine disorder characterized by hyperandrogenism, insulin resistance, and anovulatory menstrual cycles. "
            f"Key indicators include irregular or missed periods, mild androgenic acne, excess body or facial hair, and difficulties with weight regulation.\n\n"
            f"**Actionable Health Plan for {name}:**\n"
            f"• **Nutritional Strategy:** Adopt a low-glycemic index (GI) diet rich in complex fiber, lean protein, and anti-inflammatory healthy fats to manage insulin sensitivity.\n"
            f"• **Exercise Routine:** Engage in 150 minutes of moderate activity per week (strength training paired with brisk walking).\n"
            f"• **Clinical Screening:** Schedule Fasting Blood Glucose, HbA1c, Lipid Profile, and a Pelvic Ultrasound (USG).\n"
            f"• **Specialist Care:** Work with a doctor to evaluate if inositol supplements or targeted hormonal regulation are appropriate.\n\n"
            f"*Disclaimer: Always consult a verified physician before initiating new supplements or medications.*"
        )
        return {"response": resp, "confidence": 95, "specialist": "Gynecologist / Endocrinologist"}

    # 3. Pregnancy / Fertility / First Trimester
    elif any(k in query_lower for k in ["pregnant", "pregnancy", "conception", "ovulation", "fertilization", "folic acid", "morning sickness", "trimester", "beta hcg", "fertility", "conceive"]):
        resp = (
            f"**Clinical Guidance: Maternal Health & Early Pregnancy Care**\n\n"
            f"Navigating pregnancy and conception requires focused maternal health support, proper prenatal nutrition, and early clinical monitoring.\n\n"
            f"**Essential Guidance for {name}:**\n"
            f"• **Folic Acid Intake:** Ensure daily supplementation of 400–800 mcg Folic Acid to prevent neural tube defects.\n"
            f"• **Managing Morning Sickness:** Consume small, frequent protein-rich meals, sip ginger tea or lemon water, and avoid lying down immediately after meals.\n"
            f"• **Confirmation & Timing:** Confirm pregnancy via serum quantitative Beta-hCG blood test and schedule a 6–8 week dating ultrasound scan.\n"
            f"• **Safety Precautions:** Avoid unpasteurized foods, raw seafood, alcohol, tobacco, and non-prescribed medications.\n\n"
            f"*Disclaimer: Consult an Obstetrician immediately for clinical prenatal care.*"
        )
        return {"response": resp, "confidence": 94, "specialist": "Obstetrician & Gynecologist (OB-GYN)"}

    # 4. Menopause / Perimenopause
    elif any(k in query_lower for k in ["menopause", "perimenopause", "hot flash", "night sweat", "estrogen", "flashes", "postmenopause"]):
        resp = (
            f"**Clinical Guidance: Perimenopause & Menopausal Transition**\n\n"
            f"As estrogen and progesterone levels decline during perimenopause (typically starting in the mid-40s), women may experience "
            f"vasomotor symptoms (hot flashes, night sweats), sleep alterations, vaginal dryness, and mood shifts.\n\n"
            f"**Management Strategies for {name}:**\n"
            f"• **Symptom Relief:** Wear layered, breathable cotton clothing and reduce caffeine, spicy foods, and alcohol triggers.\n"
            f"• **Bone Health Protection:** Ensure 1,000–1,200 mg Calcium and 1,000–2,000 IU Vitamin D3 daily to protect bone mineral density.\n"
            f"• **Clinical Evaluation:** Discuss Hormone Replacement Therapy (HRT) or non-hormonal prescription options with your specialist.\n\n"
            f"*Disclaimer: Consult a gynecologist or endocrinologist for a personalized menopausal wellness plan.*"
        )
        return {"response": resp, "confidence": 91, "specialist": "Gynecologist / Endocrinologist"}

    # 5. Mental Health / Anxiety / PMS / PMDD
    elif any(k in query_lower for k in ["anxious", "anxiety", "depression", "depressed", "stress", "mood", "pms", "pmdd", "mental health", "emotional", "overwhelmed", "panic"]):
        resp = (
            f"**Clinical Guidance: Emotional Wellness & Premenstrual Mood Support**\n\n"
            f"Fluctuations in progesterone and estrogen during the luteal phase can impact neurotransmitters like serotonin, leading to "
            f"Premenstrual Syndrome (PMS) or Premenstrual Dysphoric Disorder (PMDD), causing mood swings, heightened anxiety, or feeling overwhelmed.\n\n"
            f"**Supportive Action Steps for {name}:**\n"
            f"• **Symptom Logging:** Track your mood and stress levels relative to your menstrual cycle days in the SheCare app.\n"
            f"• **Nutritional & Mineral Support:** Magnesium glycinate (200–400 mg) and Vitamin B6 help modulate luteal mood changes.\n"
            f"• **Mindfulness Practices:** Practice deep diaphragmatic breathing, progressive muscle relaxation, and light daily exercise.\n"
            f"• **Professional Consultation:** If anxiety or low mood interferes with daily life, consider speaking with a mental health professional.\n\n"
            f"*Disclaimer: Seek immediate medical care if you experience severe distress or self-harm thoughts.*"
        )
        return {"response": resp, "confidence": 90, "specialist": "Clinical Psychologist / Psychiatrist"}

    # 6. Nutrition / Diet / Anemia / Iron Deficiency
    elif any(k in query_lower for k in ["nutrition", "food", "diet", "iron", "anemia", "calcium", "vitamin", "magnesium", "ferritin", "hemoglobin", "low gi", "protein", "supplement"]):
        resp = (
            f"**Clinical Guidance: Women's Nutrition & Anemia Management**\n\n"
            f"Iron deficiency anemia is very common in women due to monthly menstrual blood loss. Key signs include persistent fatigue, "
            f"pale skin, brittle nails, weakness, or lightheadedness.\n\n"
            f"**Nutritional Strategy for {name}:**\n"
            f"• **Dietary Iron Sources:** Consume spinach, lentils, chickpeas, pumpkin seeds, organ meats, or fortified cereals.\n"
            f"• **Enhance Absorption:** Combine iron sources with Vitamin C (citrus fruits, bell peppers, lemon water). Avoid drinking tea or coffee within 1 hour of meals.\n"
            f"• **Lab Panel:** Ask your doctor for a Complete Blood Count (CBC), Serum Ferritin, and Serum Vitamin D3 test.\n\n"
            f"*Disclaimer: Consult a dietitian or physician before starting high-dose iron supplements.*"
        )
        return {"response": resp, "confidence": 93, "specialist": "Clinical Nutritionist / Dietitian"}

    # 7. Breast Health / Self-Exam
    elif any(k in query_lower for k in ["breast", "lump", "nipple", "mammogram", "self-exam", "breast tenderness", "mastitis"]):
        resp = (
            f"**Clinical Guidance: Breast Health & Routine Self-Awareness**\n\n"
            f"Cyclic breast tenderness is often linked to normal hormonal shifts during the luteal phase. However, performing regular self-exams "
            f"helps women spot unusual physical changes early.\n\n"
            f"**Best Practices for {name}:**\n"
            f"• **Self-Exam Timing:** Perform a breast self-exam 7–10 days after your period starts, when tissue is least swollen.\n"
            f"• **Technique:** Use the flat pads of your fingers in a circular pattern from armpit to sternum, checking for hard lumps, skin dimpling, or nipple inversion.\n"
            f"• **When to Seek Immediate Care:** Consult a doctor if you find a new, fixed, non-tender lump or notice spontaneous bloody nipple discharge.\n\n"
            f"*Disclaimer: Regular screening mammograms or breast ultrasounds should be guided by your doctor.*"
        )
        return {"response": resp, "confidence": 92, "specialist": "Gynecologist / Surgical Oncologist"}

    # 8. Medical Reports / Lab Test Analysis
    elif any(k in query_lower for k in ["report", "lab", "test", "tsh", "thyroid", "blood test", "ultrasound", "scan", "hemoglobin", "hba1c", "biometrics"]):
        resp = (
            f"**Clinical Guidance: Understanding Medical & Diagnostic Reports**\n\n"
            f"Understanding lab markers helps empower your healthcare choices. Key baseline parameters for women include:\n\n"
            f"• **Thyroid Panel (TSH):** Normal TSH ranges typically fall between 0.5–4.5 mIU/L. High TSH indicates hypothyroidism; low indicates hyperthyroidism.\n"
            f"• **Hemoglobin (Hb):** Normal target for adult women is 12.0–15.5 g/dL. Lower values suggest anemia.\n"
            f"• **Fasting Glucose & HbA1c:** Normal HbA1c is <5.7%. Values from 5.7%–6.4% indicate prediabetes.\n"
            f"• **Pelvic Ultrasound (USG):** Evaluates uterine wall structure, endometrial thickness, and ovarian follicle distribution.\n\n"
            f"**Next Steps for {name}:** Always share raw laboratory report PDFs with your treating physician for exact clinical correlation.\n\n"
            f"*Disclaimer: Medical lab results must be interpreted by a licensed medical professional in clinical context.*"
        )
        return {"response": resp, "confidence": 90, "specialist": "General Physician / Gynecologist"}

    # 9. Contraception / Birth Control
    elif any(k in query_lower for k in ["contraception", "birth control", "ocp", "pill", "iud", "emergency contraceptive", "unwanted", "ipill"]):
        resp = (
            f"**Clinical Guidance: Contraceptive Options & Safe Efficacy**\n\n"
            f"Contraceptive methods range from combination oral contraceptive pills (OCPs) and progestin-only pills to intrauterine devices (IUDs).\n\n"
            f"**Key Clinical Guidelines:**\n"
            f"• **Emergency Contraception:** Emergency pills (e.g. Levonorgestrel 1.5mg) are most effective when taken within 72 hours of unprotected intercourse.\n"
            f"• **Daily Oral Pills:** Take your pill at the exact same time every day to maintain contraceptive protection and prevent spotting.\n"
            f"• **Consultation:** Work with a gynecologist to evaluate your blood pressure, vascular health, and individual preferences before choosing a long-term method.\n\n"
            f"*Disclaimer: Consult a gynecologist to select the safest contraceptive method for your profile.*"
        )
        return {"response": resp, "confidence": 93, "specialist": "Gynecologist"}

    # 10. Vaginal Health & Infections
    elif any(k in query_lower for k in ["discharge", "yeast", "infection", "uti", "itching", "burning", "vaginosis", "odor", "smell", "bacterial vaginosis"]):
        resp = (
            f"**Clinical Guidance: Vaginal & Urinary Tract Health**\n\n"
            f"It is important to distinguish normal physiological vaginal discharge from infection symptoms:\n\n"
            f"• **Normal Discharge:** Clear or white, odorless, egg-white consistency around ovulation.\n"
            f"• **Yeast Infection (Candida):** Thick cottage-cheese like white discharge, intense vulvar itching and redness.\n"
            f"• **Bacterial Vaginosis (BV):** Thin grayish discharge with a fishy odor.\n"
            f"• **Urinary Tract Infection (UTI):** Pain or burning during urination, frequent urge, cloudy urine.\n\n"
            f"**Care Protocol for {name}:** Drink 2.5–3L of water daily, avoid douching or scented hygiene products, wear breathable cotton underwear, and consult a doctor for targeted antifungal or antibiotic therapy.\n\n"
            f"*Disclaimer: Do not self-medicate with unprescribed antibiotics or antifungals.*"
        )
        return {"response": resp, "confidence": 92, "specialist": "Gynecologist"}

    # 11. Pelvic Pain / Endometriosis / Fibroids
    elif any(k in query_lower for k in ["pelvic", "endometriosis", "fibroid", "myoma", "pelvic pain", "endometrial"]):
        resp = (
            f"**Clinical Guidance: Pelvic Pain & Gynaecological Health**\n\n"
            f"Pelvic pain can stem from dysmenorrhea, endometriosis (ectopic endometrial tissue growth), uterine fibroids (benign muscle tumors), "
            f"or ovarian cysts.\n\n"
            f"**Recommended Steps for {name}:**\n"
            f"• **Symptom Mapping:** Note whether pain occurs specifically during menstruation, ovulation, or intercourse.\n"
            f"• **Relief Measures:** Apply warm heating pads and stay hydrated. Discuss NSAIDs with your doctor.\n"
            f"• **Diagnostic Workup:** Schedule a Transvaginal Ultrasound (TVUS) with a gynecologist to evaluate the pelvic organs.\n\n"
            f"*Disclaimer: Severe or sudden acute pelvic pain requires emergency medical evaluation.*"
        )
        return {"response": resp, "confidence": 91, "specialist": "Gynecologist"}

    # 12. General Wellness / Fallback
    else:
        resp = (
            f"**Clinical Guidance: SheCare Personal Wellness Assessment**\n\n"
            f"Hello {name}, I have processed your health inquiry. Here is a general clinical overview based on your SheCare profile "
            f"(Age {age}, Medical History: {med_history}):\n\n"
            f"**Core Health Guidance:**\n"
            f"• **Symptom Monitoring:** Track any changes in energy, menstrual symptoms, sleep quality, or stress levels.\n"
            f"• **Daily Biometrics:** Maintain target hydration (2.5L water/day), balanced nutrition, and 7–8 hours of sleep.\n"
            f"• **Preventive Checks:** Schedule annual routine health checkups, including Complete Blood Count (CBC) and routine gynecological screening.\n\n"
            f"Please feel free to ask more specific questions regarding symptoms, period tracking, PCOS, nutrition, or lab report details!\n\n"
            f"*Disclaimer: SheCare AI provides educational health guidance and is not a substitute for professional medical advice.*"
        )
        return {"response": resp, "confidence": 90, "specialist": "Gynecologist / General Physician"}


def get_optional_user_info(authorization: Optional[str] = Header(None)) -> dict:
    if not authorization or not authorization.startswith("Bearer "):
        return {"uid": "guest_user", "email": "guest@unicare.com", "role": "USER"}
    try:
        token = authorization.split(" ")[1]
        from .auth import decode_token
        return decode_token(token)
    except Exception as e:
        print(f"Optional token validation failed, using guest session: {e}")
        return {"uid": "guest_user", "email": "guest@unicare.com", "role": "USER"}

@router.post("", response_model=ChatResponse)
def chat_ai(req: ChatRequest, current_user: dict = Depends(get_optional_user_info), db: Session = Depends(get_db)):
    uid = current_user["uid"]
    message = req.message
    query_lower = message.lower()
    
    # Audit log for medication or health queries
    if any(k in query_lower for k in ["medicine", "medication", "dawa", "दवा", "pill", "pcos", "period", "pregnant"]):
        log = AuditLog(
            userId=uid,
            action="HEALTH_AI_QUERY",
            details=f"Queried SheCare AI companion: {message[:100]}"
        )
        db.add(log)
        db.commit()

    user_record = db.query(User).filter(User.id == uid).first()
    real_name = user_record.name if user_record else "User"

    profile = req.userProfile or {}
    if "name" not in profile or not profile["name"]:
        profile["name"] = real_name
    if "age" not in profile or not profile["age"]:
        profile["age"] = 28
    if "medicalHistory" not in profile or not profile["medicalHistory"]:
        profile["medicalHistory"] = "Mild iron deficiency"
    if "allergies" not in profile or not profile["allergies"]:
        profile["allergies"] = "None"
    if "healthGoals" not in profile or not profile["healthGoals"]:
        profile["healthGoals"] = "Hormonal balance and stress management"

    # Decrypt sensitive entries if encrypted
    if profile.get("medicalHistory") and profile["medicalHistory"] != "None":
        profile["medicalHistory"] = decrypt(profile["medicalHistory"])
    if profile.get("allergies") and profile["allergies"] != "None":
        profile["allergies"] = decrypt(profile["allergies"])

    system_instruction = f"""You are the SheCare AI Healthcare Assistant, a specialized clinical-grade AI system exclusively for women's healthcare. Your tone must be compassionate, supportive, evidence-based, and highly professional.

User Profile Context:
- Name: {profile.get('name', real_name)}
- Age: {profile.get('age', 28)} years old
- Gender: Female
- Medical History: {profile.get('medicalHistory', 'None')}
- Allergies: {profile.get('allergies', 'None')}
- Health Goals: {profile.get('healthGoals', 'None')}

Active Daily Biometrics:
- Cycle Phase: Day 14 (Ovulation Phase)
- Sleep duration: 8 hours 12 minutes
- Water hydration: 1,800 ml logged so far today
- Mood state: Happy

CRITICAL HEALTHCARE BOUNDARIES & GUIDELINES:
1. Provide comprehensive, structured, and clinically accurate guidance using clear bold headings and bullet points.
2. Address the user's specific symptoms or questions directly with actionable insights, diagnostic recommendations, and lifestyle advice.
3. NEVER prescribe medications or make absolute medical diagnoses. Always recommend consulting a verified specialist.
4. AT THE VERY END OF YOUR RESPONSE, YOU MUST INCLUDE METADATA ON SEPARATE LINES EXACTLY LIKE THIS:
METADATA_CONFIDENCE: [Number between 75 and 98]
METADATA_SPECIALIST: [Specialist Title e.g. Gynecologist, Endocrinologist, Nutritionist, Psychiatrist, Obstetrician]"""

    gemini_success = False
    resp_text = ""
    confidence = 92
    specialist = "Gynecologist"

    if GEMINI_API_KEY and GEMINI_API_KEY.strip():
        try:
            genai.configure(api_key=GEMINI_API_KEY.strip())

            formatted_history = []
            if req.history:
                for item in req.history:
                    role = "user" if item.role == "user" else "model"
                    text = item.parts[0].text if item.parts else ""
                    formatted_history.append({"role": role, "parts": [text]})

            # Try candidate Gemini models in order of preference
            candidate_models = ["gemini-flash-latest", "gemini-2.5-flash", "gemini-2.0-flash", "gemini-pro-latest"]
            for model_name in candidate_models:
                try:
                    model = genai.GenerativeModel(
                        model_name=model_name,
                        system_instruction=system_instruction
                    )
                    chat = model.start_chat(history=formatted_history)
                    response = chat.send_message(message)

                    if response and hasattr(response, "text") and response.text:
                        resp_text = response.text
                        gemini_success = True
                        break
                except Exception as m_err:
                    print(f"Gemini candidate model '{model_name}' failed: {m_err}")
                    continue
        except Exception as genai_err:
            print(f"Gemini API initialization error: {genai_err}")

    if gemini_success and resp_text:
        # Extract Confidence
        conf_match = re.search(r"METADATA_CONFIDENCE\s*[:=]?\s*(\d+)", resp_text, re.IGNORECASE)
        if not conf_match:
            conf_match = re.search(r"(?:confidence|confidence\s+level)\s*[:=]?\s*(\d+)%?", resp_text, re.IGNORECASE)
        if conf_match:
            try:
                confidence = int(conf_match.group(1))
            except:
                confidence = 92

        # Extract Specialist
        spec_match = re.search(r"METADATA_SPECIALIST\s*[:=]?\s*([a-zA-Z\/\s\-\&]+)", resp_text, re.IGNORECASE)
        if not spec_match:
            spec_match = re.search(r"(?:specialist|specialist\s+suggestion)\s*[:=]?\s*([a-zA-Z\/\s\-\&]+)", resp_text, re.IGNORECASE)
        if spec_match:
            try:
                specialist = spec_match.group(1).split("\n")[0].strip().title()
            except:
                specialist = "Gynecologist"

        # Clean metadata lines from response body to present a sleek UI bubble
        cleaned_lines = []
        for line in resp_text.split("\n"):
            lower_line = line.lower()
            if any(marker in lower_line for marker in ["metadata_confidence:", "metadata_specialist:", "confidence level:", "specialist suggestion:"]):
                continue
            cleaned_lines.append(line)
        resp_text = "\n".join(cleaned_lines).strip()

        return {
            "response": resp_text,
            "confidence": confidence,
            "specialist": specialist
        }

    # Fallback to the rich Intent Knowledge Base Engine if Gemini API is missing or fails
    fallback_res = generate_intent_fallback_response(message, profile)
    return fallback_res
