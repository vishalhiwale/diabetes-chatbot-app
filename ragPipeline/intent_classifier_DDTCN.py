import torch
import torch.nn as nn
import pickle
import numpy as np
from transformers import AutoModel, AutoTokenizer
import os
from .DDTCN_model import DDTCN
import joblib
from pathlib import Path
from huggingface_hub import snapshot_download

device = "cuda" if torch.cuda.is_available() else "cpu"

# intent map
INTENT_MAP = {
    "blood_sugar_management": "Blood_Sugar_Management",
    "lifestyle_and_diet": "Lifestyle_and_Diet",
    "symptoms": "Symptoms",
    "general": "General",
    "treatment_and_medication": "Treatment_and_medication",
    "diagnosis_and_reports": "Tests,Reports,Diagnosis",
    "complications": "Complications",
    "diet": "Lifestyle_and_Diet"
}

# Project directories
BASE_DIR = Path(__file__).resolve().parent.parent
MODEL_DIR = BASE_DIR / "savedModels"

# Hugging Face private repository
HF_MODEL_REPO = os.getenv(
    "HF_MODEL_REPO",
    "Vishal081/diabetes-chatbot-models"
)

HF_TOKEN = os.getenv("HF_TOKEN")

if not HF_TOKEN:
    raise ValueError("HF_TOKEN environment variable is missing.")

snapshot_download(
    repo_id=HF_MODEL_REPO,
    repo_type="model",
    local_dir=str(MODEL_DIR),
    token=HF_TOKEN
)

print("[INFO] Models downloaded successfully!")

# Model paths
ddtcn_path = MODEL_DIR / "ddtcn_model.pt"
selector_path = MODEL_DIR / "selector.pkl"
bert_model_path = MODEL_DIR / "bert_model"
bert_tokenizer_path = MODEL_DIR / "bert_tokenizer"
labelencoder_path = MODEL_DIR / "label_encoder.joblib"

# Verify required files
required_paths = [
    ddtcn_path,
    selector_path,
    bert_model_path,
    bert_tokenizer_path,
    labelencoder_path
]

for path in required_paths:
    if not path.exists():
        raise FileNotFoundError(f"Missing model file: {path}")
    
# Load BERT tokenizer and model
tokenizer = AutoTokenizer.from_pretrained(str(bert_tokenizer_path))
bert_model = AutoModel.from_pretrained(str(bert_model_path)).to(device)

# Load feature selector
with open(selector_path, "rb") as f:
    selector = pickle.load(f)

# Load DDTCN model
model = DDTCN(input_dim=256, num_classes=7).to(device)

model.load_state_dict(
    torch.load(ddtcn_path, map_location=device)
)

model.eval()

# Load label encoder
labelencoder = joblib.load(labelencoder_path)

print("[SUCCESS] Intent classification models loaded!")

# def predict(query):
#     inputs = tokenizer(
#         query,
#         return_tensors="pt",
#         truncation=True,
#         padding=True,
#         max_length=128
#     ).to(device)

#     with torch.no_grad():
#         outputs = bert_model(**inputs)

#     cls = outputs.last_hidden_state[:, 0, :]
#     mean = outputs.last_hidden_state.mean(dim=1)

#     emb = torch.cat((cls, mean), dim=1).cpu().numpy()

#     # Feature selection
#     emb = selector.transform(emb)

#     emb = torch.tensor(emb, dtype=torch.float32).to(device)

#     with torch.no_grad():
#         out = model(emb)
#         pred = torch.argmax(out, dim=1).item()

#     return pred

def predict_topk_json(query, k=3):
    device = next(model.parameters()).device

    # Step 1: Tokenize
    inputs = tokenizer(
        query,
        return_tensors="pt",
        truncation=True,
        padding=True,
        max_length=128
    ).to(device)

    # Step 2: Get BERT embeddings
    with torch.no_grad():
        outputs = bert_model(**inputs)

    cls = outputs.last_hidden_state[:, 0, :]
    mean = outputs.last_hidden_state.mean(dim=1)

    emb = torch.cat((cls, mean), dim=1).cpu().numpy()

    # Step 3: Feature selection
    emb = selector.transform(emb)

    emb = torch.tensor(emb, dtype=torch.float32).to(device)

    # Step 4: DDTCN prediction
    with torch.no_grad():
        logits = model(emb)   # <-- this is your output

    probs = torch.softmax(logits, dim=1)[0]

    # Step 5: Top-K
    top_probs, top_ids = torch.topk(probs, k)

    result = []
    for prob, idx in zip(top_probs, top_ids):
        intent = labelencoder.inverse_transform([idx.item()])[0]

        intent = INTENT_MAP.get(intent, intent)

        result.append({
            "intent": intent,
            "prob": round(prob.item(), 4)
        })

    return result

# print(predict_topk_json("Why do I get blurry vision when my sugar spikes?"))