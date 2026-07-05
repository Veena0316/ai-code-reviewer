import os
import json
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

def review_code(code: str, language: str) -> dict:
    prompt = """
You are an expert code reviewer. Review the code and respond ONLY in valid JSON.
No extra text. No markdown. Just raw JSON like this:
{
  "bugs": ["bug1", "bug2"],
  "security_issues": ["issue1"],
  "quality_score": 7,
  "score_explanation": "reason here",
  "improvements": ["tip1", "tip2"],
  "refactored_code": "improved code here"
}

Language: """ + language + """
Code:
""" + code

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.3,
        max_tokens=2000
    )

    content = response.choices[0].message.content.strip()

    start = content.find("{")
    end = content.rfind("}") + 1
    content = content[start:end]

    return json.loads(content)