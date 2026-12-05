# CodeLens — AI Code Explainer

A small Flask web app where users paste code, choose a language (or Auto-detect), and receive a plain-language explanation of the code's purpose, main execution steps, and potential errors or risks.

## Features
- Code editor with line numbers and live character count
- Language selector with Auto-detect
- Explain button with loading state
- Purpose, how-it-works, and risks sections
- Empty-input and too-long validation (20,000-character limit)
- Copy explanation button
- Responsive dark interface
- API key stays on the server; it is never placed in browser JavaScript

## Run locally

1. Install Python 3.10 or newer.
2. Open a terminal in this project folder and create a virtual environment:

   ```bash
   python -m venv .venv
   ```

3. Activate it:

   **Windows PowerShell**
   ```powershell
   .venv\Scripts\Activate.ps1
   ```

   **macOS / Linux**
   ```bash
   source .venv/bin/activate
   ```

4. Install dependencies:

   ```bash
   pip install -r requirements.txt
   ```

5. Copy `.env.example` to `.env` and add your Gemini API key:

   ```env
   GEMINI_API_KEY=your_actual_gemini_key
   GEMINI_MODEL=gpt-5.5
   ```

6. Start the app:

   ```bash
   python app.py
   ```

7. Open http://127.0.0.1:5000 in your browser.

## Notes
- The app sends pasted code to the Gemini API for analysis. Do not paste passwords, API keys, private keys, or other secrets.
- The app explains code; it does not execute or sandbox it.
- The 20,000-character limit is enforced in both the browser and backend.
- Change `MAX_CODE_CHARS` in `app.py` if you want a different limit.
- Keep `.env` private and do not commit it to source control.


## Free AI provider
This project uses Google's Gemini API instead of a paid OpenAI API. Create a key in Google AI Studio and place it in `.env` as `GEMINI_API_KEY`. The selected model is `gemini-3.8-flash`; free-tier availability and request limits depend on Google's current quota and model availability. Free-tier data may be used by Google to improve its products, so avoid submitting passwords, API keys, private code, or confidential information.
