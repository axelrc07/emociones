import os
os.environ["TF_CPP_MIN_LOG_LEVEL"] = "3"
os.environ["TF_ENABLE_ONEDNN_OPTS"] = "0"

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import base64
import numpy as np
import cv2
from fer.fer import FER

app = FastAPI(title="Emotion Detector API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load FER detector once at startup (MTCNN is more accurate)
detector = FER(mtcnn=False)

EMOTION_MAP = {
    "happy": {"label": "Feliz", "emoji": "😊", "color": "#FFD700"},
    "sad": {"label": "Triste", "emoji": "😢", "color": "#4A90D9"},
    "angry": {"label": "Enojado", "emoji": "😠", "color": "#E53E3E"},
    "surprise": {"label": "Sorprendido", "emoji": "😲", "color": "#FF8C00"},
    "fear": {"label": "Temeroso", "emoji": "😨", "color": "#9B59B6"},
    "disgust": {"label": "Disgustado", "emoji": "🤢", "color": "#27AE60"},
    "neutral": {"label": "Neutral", "emoji": "😐", "color": "#95A5A6"},
}


class ImagePayload(BaseModel):
    image: str  # base64 encoded image (data:image/jpeg;base64,...)


class EmotionResult(BaseModel):
    dominant: str
    label: str
    emoji: str
    color: str
    confidence: float
    scores: dict
    face_detected: bool


@app.get("/")
def root():
    return {"status": "ok", "message": "Emotion Detector API running"}


@app.get("/health")
def health():
    return {"status": "healthy"}


@app.post("/detect", response_model=EmotionResult)
async def detect_emotion(payload: ImagePayload):
    try:
        # Strip data URL prefix if present
        img_data = payload.image
        if "," in img_data:
            img_data = img_data.split(",", 1)[1]

        # Decode base64 to numpy array
        img_bytes = base64.b64decode(img_data)
        img_array = np.frombuffer(img_bytes, dtype=np.uint8)
        frame = cv2.imdecode(img_array, cv2.IMREAD_COLOR)

        if frame is None:
            raise HTTPException(status_code=400, detail="Invalid image data")

        # Detect emotions
        results = detector.detect_emotions(frame)

        if not results:
            # No face detected — return neutral with zero scores
            neutral_scores = {k: 0.0 for k in EMOTION_MAP}
            neutral_scores["neutral"] = 1.0
            meta = EMOTION_MAP["neutral"]
            return EmotionResult(
                dominant="neutral",
                label=meta["label"],
                emoji=meta["emoji"],
                color=meta["color"],
                confidence=0.0,
                scores=_build_scores(neutral_scores),
                face_detected=False,
            )

        # Use the first detected face
        face = results[0]
        emotions: dict = face["emotions"]

        dominant = max(emotions, key=emotions.get)
        confidence = float(emotions[dominant])
        meta = EMOTION_MAP.get(dominant, EMOTION_MAP["neutral"])

        return EmotionResult(
            dominant=dominant,
            label=meta["label"],
            emoji=meta["emoji"],
            color=meta["color"],
            confidence=confidence,
            scores=_build_scores(emotions),
            face_detected=True,
        )

    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))


def _build_scores(emotions: dict) -> dict:
    """Return scores keyed by Spanish labels with metadata."""
    result = {}
    for key, val in emotions.items():
        meta = EMOTION_MAP.get(key, {"label": key, "emoji": "❓", "color": "#ccc"})
        result[key] = {
            "value": round(float(val) * 100, 1),
            "label": meta["label"],
            "emoji": meta["emoji"],
            "color": meta["color"],
        }
    return result
