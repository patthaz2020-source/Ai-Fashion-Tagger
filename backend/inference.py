from __future__ import annotations

import json
import threading
from typing import List, Dict, Any

import numpy as np
import tensorflow as tf
from PIL import Image, ImageOps

MODEL_PATH = "model/fashion_tagger.keras"
LABELS_PATH = "model/labels.json"
IMG_SIZE = 224

_model_lock = threading.Lock()
_model = None
_labels: List[str] | None = None


def ensure_loaded():
    global _model, _labels
    if _model is not None and _labels is not None:
        return _model, _labels

    with _model_lock:
        if _model is None:
            _model = tf.keras.models.load_model(MODEL_PATH, compile=False)

        if _labels is None:
            with open(LABELS_PATH, "r", encoding="utf-8") as f:
                data = json.load(f)
            labels = data.get("labels")
            if not isinstance(labels, list) or not labels:
                raise ValueError("labels.json must be in format: {\"labels\": [...]}")

            # normalize: keep as-is but trim spaces
            _labels = [str(x).strip() for x in labels]

    return _model, _labels


def preprocess_pil(img: Image.Image) -> np.ndarray:
    img = ImageOps.exif_transpose(img)
    img = img.convert("RGB").resize((IMG_SIZE, IMG_SIZE))
    arr = (np.asarray(img).astype("float32") / 255.0)[None, ...]  # (1,224,224,3)
    return arr


def predict_multi_tag(img: Image.Image, threshold: float = 0.35, top_k: int = 5) -> Dict[str, Any]:
    model, labels = ensure_loaded()

    x = preprocess_pil(img)
    probs = model.predict(x, verbose=0)[0]  # (num_labels,)

    if len(probs) != len(labels):
        raise ValueError(f"Model outputs {len(probs)} scores but labels.json has {len(labels)} labels")

    pairs = list(zip(labels, probs.tolist()))

    # raw probabilities for ALL labels (efficient structure)
    raw = {
        "labels": [p[0] for p in pairs],
        "scores": [float(p[1]) for p in pairs],
    }

    # top tags
    selected = [(lbl, sc) for (lbl, sc) in pairs if sc >= threshold]
    selected.sort(key=lambda t: t[1], reverse=True)

    if not selected:
        selected = sorted(pairs, key=lambda t: t[1], reverse=True)[:top_k]
    else:
        selected = selected[:top_k]

    top_tags = [{"label": lbl, "score": float(sc)} for lbl, sc in selected]

    return {"top_tags": top_tags, "raw_probabilities": raw}
