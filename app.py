import os
from flask import Flask, render_template, request, jsonify
from google import genai
from dotenv import load_dotenv

from pathlib import Path

load_dotenv(Path(__file__).resolve().parent / ".env", override=True)
app = Flask(__name__)
MAX_CODE_CHARS = 20000

@app.get("/")
def home():
    return render_template("index.html", max_chars=MAX_CODE_CHARS)

@app.post("/api/explain")
def explain():
    data = request.get_json(silent=True) or {}
    code = data.get("code", "")
    language = data.get("language", "Auto-detect")

    if not isinstance(code, str) or not code.strip():
        return jsonify(error="Please paste some code before asking for an explanation."), 400
    if len(code) > MAX_CODE_CHARS:
        return jsonify(error=f"That code is too long. Please keep it under {MAX_CODE_CHARS:,} characters."), 413

    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        return jsonify(error="The AI service is not configured yet. Add your GEMINI_API_KEY to the .env file and restart the app."), 503

    try:
        client = genai.Client(api_key=api_key)
        prompt = f"""Explain the following code in plain, beginner-friendly language.
Selected language: {language}

Organize the answer using these exact sections:
PURPOSE
Explain what the code is intended to do in a few sentences.

HOW IT WORKS
Describe the main steps in execution, in order. Explain important functions, variables, and logic without merely repeating the code.

POTENTIAL ERRORS & RISKS
Identify concrete bugs, edge cases, security concerns, unsafe assumptions, or performance issues visible in the code. If none are apparent, say so, but mention that this is not a guarantee. Distinguish definite errors from possible risks. Do not claim the code was executed or tested.

Keep the explanation accurate and approachable. If the language is set to Auto-detect, infer it from the code. If the snippet is incomplete, state what cannot be determined.

CODE:
```{language}
{code}
```"""
        response = client.models.generate_content(
            model=os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite"),
            contents=(
                "You are a careful programming tutor. Explain code accurately, "
                "clearly, and in plain language. Never invent execution results.\\n\\n"
                + prompt
            ),
            config={"max_output_tokens": 1400},
        )
        return jsonify(explanation=response.text or "The AI returned an empty explanation. Please try again.")
    except Exception as exc:
        app.logger.exception("Gemini API error")

        return jsonify(
            error=f"Gemini API Error: {type(exc).__name__}: {str(exc)}"
        ), 500
if __name__ == "__main__":
    app.run(host="127.0.0.1", port=int(os.getenv("PORT", "5000")), debug=True)
