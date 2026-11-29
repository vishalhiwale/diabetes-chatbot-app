from .retriever import DiabetesRetriever
from .groq_llama import GroqLlama
from .intent_classifier_DDTCN import predict_topk_json

print("Loading retriever...")
retriever = DiabetesRetriever()
print("Loading LLm...")
llm = GroqLlama()
print("RAG Engine is ready !")

def build_prompt(user_query, retrieved_chunks, user_profile, last_messages):
    context_text = ""
    for chunk in retrieved_chunks:
        context_text += f"\n[INTENT: {chunk['intent']}]\n{chunk['text']}\n"

    history_text = ""
    for msg in reversed(last_messages):  # oldest first
        # history_text += f"{msg.role.upper()}: {msg.content}\n"   
        # history_text += f"{msg['role'].upper()}: {msg['content']}\n"   
        if isinstance(msg, dict):
            role = msg.get("role", "user").upper()
            content = msg.get("content", "")
            history_text += f"{role}: {content}\n"

    profile_text = f"""
USER PROFILE:
Name: {user_profile.name}
Age: {user_profile.age}
Gender: {user_profile.gender}
Weight: {user_profile.weight}
BP: {user_profile.bloodPressure}
Diabetes Type: {user_profile.diabetesType}
Medications: {user_profile.medications}
Allergies: {user_profile.allergies}
Diet Preference: {user_profile.dietPreference}
Other Diseases: {user_profile.otherDiseases}
"""

    prompt = f"""
You are a diabetes medical chatbot.

STRICT RULES:
- Use only the given context and user profile.
- Use the last conversation history to continue naturally.
- If context doesn't contain the answer, say:
  "I am not fully sure based on my stored knowledge."
- Be safe and patient-friendly.
- If emergency symptoms appear, recommend urgent medical care.
- Do NOT invent medicines, dosages, or lab values.

{profile_text}

LAST 4 MESSAGES HISTORY:
{history_text}

USER QUESTION:
{user_query}

CONTEXT FROM KNOWLEDGE BASE:
{context_text}

Now answer in simple clear language.
"""
    return prompt


def build_general_prompt(user_query, user_profile, last_messages):

    history_text = ""

    for msg in reversed(last_messages):
        if isinstance(msg, dict):
            role = msg.get("role", "user").upper()
            content = msg.get("content", "")
            history_text += f"{role}: {content}\n"

    profile_text = f"""
USER PROFILE:
Name: {user_profile.name}
Age: {user_profile.age}
Gender: {user_profile.gender}
Weight: {user_profile.weight}
BP: {user_profile.bloodPressure}
Diabetes Type: {user_profile.diabetesType}
Medications: {user_profile.medications}
Allergies: {user_profile.allergies}
Diet Preference: {user_profile.dietPreference}
Other Diseases: {user_profile.otherDiseases}
"""

    prompt = f"""
You are a diabetes assistant.

RULES:
- Answer using your general medical knowledge.
- Be safe and patient-friendly.
- Do NOT give exact medicine dosage.
- If emergency symptoms appear, suggest urgent medical care.

{profile_text}

LAST 4 MESSAGES HISTORY:
{history_text}

USER QUESTION:
{user_query}

Give the best helpful answer.
"""
    return prompt


def generate_answer(user_query, user_profile, last_messages):

    last_messages = last_messages or []
    
    top_intents = predict_topk_json(user_query, k=3)
    allowed_intents = [x["intent"] for x in top_intents]

    retrieved = retriever.search(user_query, top_k=5, allowed_intents=allowed_intents)

    if retrieved and retrieved[0]["distance"] < 1.2:
        prompt = build_prompt(user_query, retrieved, user_profile, last_messages)
        return llm.generate(prompt)

    retrieved_all = retriever.search(user_query, top_k=5, allowed_intents=None)

    if retrieved_all and retrieved_all[0]["distance"] < 1.2:
        prompt = build_prompt(user_query, retrieved_all, user_profile, last_messages)
        return llm.generate(prompt)

    prompt = build_general_prompt(user_query, user_profile, last_messages)
    return llm.generate(prompt)
