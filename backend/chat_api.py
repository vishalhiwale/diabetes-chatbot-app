import sys
import os

sys.path.append(os.path.abspath(".."))

from fastapi import FastAPI
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from ragPipeline.rag_engine import generate_answer

app = FastAPI()

origins = [
    "http://localhost:5137",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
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


@app.post("/chat")
async def chat(request: ChatRequest):

    reply = generate_answer(
        request.message,
        request.user_profile,
        request.last_messages
    )

    return {"reply": reply}