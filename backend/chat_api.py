import sys
import os

sys.path.append(os.path.abspath(".."))

from fastapi import FastAPI
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from ragPipeline.rag_engine import generate_answer

app = FastAPI(title="Diabetes Chatbot API")

# origins = [
#     "http://localhost:5137",
# ]
# Frontend URL configured during deployment
frontend_url = os.getenv(
    "FRONTEND_URL",
    "http://localhost:5173"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[frontend_url],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
class UserProfile(BaseModel):
    name: str
    age: int
    gender: str
    weight: str
    bloodPressure: str
    diabetesType: str
    medications: str
    allergies: str
    dietPreference: str
    otherDiseases: str


class ChatRequest(BaseModel):
    message: str
    user_profile: UserProfile
    last_messages: list

@app.get("/")
def home():
    return {"message": "Diabetes RAG API is running"}

@app.get("/health")
def health():
    return {"status": "healthy"}

@app.post("/chat")
async def chat(request: ChatRequest):

    reply = generate_answer(
        request.message,
        request.user_profile,
        request.last_messages
    )

    return {"reply": reply}