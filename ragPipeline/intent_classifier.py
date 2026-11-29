import joblib
import pickle
import os
import numpy as np
# from transformers import AutoTokenizer, AutoModelForSequenceClassification

# model_path = r"..\..\BERT_Tokenizer&Classification_Model"
# model_path = os.path.abspath(os.path.join(BASE_DIR, "..", "BERT_Tokenizer&Classification_Model"))

# tokenizer = AutoTokenizer.from_pretrained(model_path)
# model = AutoModelForSequenceClassification.from_pretrained(model_path)

# labelencoder = joblib.load(r"..\BERT_Tokenizer&Classification_Model\label_encoder.joblib")

# model 1000 epochs
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
model_path = os.path.join(BASE_DIR, "model_1000_epochs.pkl")
label_encoder_path = os.path.join(BASE_DIR, "..", "BERT_Tokenizer&Classification_Model", "label_encoder.joblib")
# Load Model
# with open(model_path, 'rb') as f:
#     # This usually contains the Pipeline (Vectorizer + Classifier)
#     model = pickle.load(f)

#-------------------------------------------------------------------------------------------------------------------
# Load the model with the security flag disabled
try:
    model = joblib.load(model_path)
    print("Success! Model loaded with joblib.")
except Exception as e:
    print(f"Joblib also failed: {e}")

# Load the label encoder (ignore the version warning for now)
labelencoder = joblib.load(label_encoder_path)
#-------------------------------------------------------------------------------------------------------------------

# model.eval()
# query = np.array(["What are the types of diabetes?"]).reshape(-1, 1)
# predictions = model.transform(query)
# print(f"model dict: {model.__dict__}")
# print(dir(model))
# print(vars(model))

# INTENT_MAP = {
#     "blood_sugar_management": "Blood_Sugar_Management",
#     "lifestyle_and_diet": "Lifestyle_and_Diet",
#     "symptoms": "Symptoms",
#     "general": "General",
#     "treatment_and_medication": "Treatment_and_medication",
#     "diagnosis_and_reports": "Tests,Reports,Diagnosis",
#     "complications": "Complications",
#     "diet": "Lifestyle_and_Diet"
# }


# def predict_topk_json(query, k=3):
#     device = next(model.parameters()).device

#     enc = tokenizer(query, return_tensors="pt", truncation=True, padding=True)
#     enc = {k1: v1.to(device) for k1, v1 in enc.items()}

#     with torch.no_grad():
#         outputs = model(**enc)

#     probs = torch.softmax(outputs.logits, dim=1)[0] 

#     top_probs, top_ids = torch.topk(probs, k)

#     result = []
#     for prob, idx in zip(top_probs, top_ids):
#         intent = labelencoder.inverse_transform([idx.item()])[0]

#         intent = INTENT_MAP.get(intent, intent)

#         result.append({
#             "intent": intent,
#             "prob": round(prob.item(), 4)
#         })

#     return result
