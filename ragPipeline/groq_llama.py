import os
from groq import Groq
from dotenv import load_dotenv

# load_dotenv()   
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
env_path = os.path.join(BASE_DIR, ".env")

load_dotenv(env_path)


class GroqLlama:
    def __init__(self):
        api_key = os.getenv("GROQ_API_KEY")

        if not api_key:
            raise ValueError("GROQ_API_KEY not found in .env file or environment variables.")

        self.client = Groq(api_key=api_key)

    # def generate(self, prompt, model="llama-3.3-70b-versatile"):
    def generate(self, prompt, model="openai/gpt-oss-120b"):
        response = self.client.chat.completions.create(
            model=model,
            messages=[
                {
                    "role": "system",
                    "content": (
                        "You are a diabetes chatbot. Give safe, patient-friendly answers. "
                        "If there is emergency or red flags, recommend urgent medical care."
                    )
                },
                {"role": "user", "content": prompt}
            ],
            temperature=0.3,
            max_tokens=700
        )

        return response.choices[0].message.content

# user = GroqLlama()

# prompt=''
# while(prompt != 'exit'):
#     prompt = input("User: ")
#     response = user.generate(prompt=prompt)
#     print(f"Chatbot : {response}")