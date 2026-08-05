import os
import logging
import urllib.request
import json
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from app.config import SARVAM_API_KEY

router = APIRouter(prefix="/api/tts", tags=["tts"])
logger = logging.getLogger(__name__)

class TTSRequest(BaseModel):
    text: str
    lang: Optional[str] = "en-IN"
    speaker: Optional[str] = "kavya"  # Soft & Simple Indian Female Voice
    pace: Optional[float] = 0.9       # Gentle natural speech rate

@router.post("")
async def generate_speech(payload: TTSRequest):
    text = payload.text.strip()
    if not text:
        raise HTTPException(status_code=400, detail="Text parameter is required")
        
    api_key = SARVAM_API_KEY or os.getenv("SARVAM_API_KEY", "sk_8xi51oql_AvAOygwJfy8UOmp2RAccoLwf")

    target_lang = "hi-IN" if payload.lang and (payload.lang == "hi" or payload.lang.startswith("hi")) else "en-IN"
    selected_speaker = payload.speaker or ("neha" if target_lang == "hi-IN" else "kavya")

    v2_speakers = ["anushka", "manisha", "vidya"]
    selected_model = "bulbul:v2" if selected_speaker.lower() in v2_speakers else "bulbul:v3"
    speech_pace = payload.pace if payload.pace else 0.9

    try:
        req_body = json.dumps({
            "inputs": [text],
            "target_language_code": target_lang,
            "speaker": selected_speaker,
            "model": selected_model,
            "pitch": 0,
            "pace": speech_pace,
            "loudness": 1.5,
            "speech_sample_rate": 22050,
            "enable_preprocessing": True
        }).encode("utf-8")

        req = urllib.request.Request(
            "https://api.sarvam.ai/text-to-speech",
            data=req_body,
            headers={
                "api-subscription-key": api_key,
                "Content-Type": "application/json"
            },
            method="POST"
        )

        with urllib.request.urlopen(req, timeout=12) as response:
            res_data = json.loads(response.read().decode("utf-8"))
            audios = res_data.get("audios", [])
            if not audios:
                return {"error": "No audio payload returned", "fallback": True}
            return {
                "audio": audios[0],
                "speaker": selected_speaker,
                "provider": f"Sarvam AI ({selected_speaker} - Simple Indian Female Voice)"
            }

    except Exception as e:
        logger.warning(f"Sarvam AI TTS call failed: {e}")
        return {"error": str(e), "fallback": True}
