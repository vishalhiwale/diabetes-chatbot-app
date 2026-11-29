import torch
import torch.nn as nn
import pickle
import numpy as np
from transformers import AutoModel, AutoTokenizer
import os
from .DDTCN_model import DDTCN
import joblib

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

# model paths
ddtcn = "../savedModels/ddtcn_model.pt"
selector = "../savedModels/selector.pkl"
bert_model = "../savedModels/bert_model"
bert_tokenizer = "../savedModels/bert_tokenizer"
labelencoder = "../savedModels/label_encoder.joblib"

# Load tokenizer + BERT
tokenizer = AutoTokenizer.from_pretrained(bert_tokenizer)
bert_model = AutoModel.from_pretrained(bert_model).to(device)

# Load selector
with open(selector, "rb") as f:
    selector = pickle.load(f)
    
model = DDTCN(input_dim=256, num_classes=7).to(device)
model.load_state_dict(torch.load(ddtcn))
model.eval()

# load labelencoder
labelencoder = joblib.load(labelencoder)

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