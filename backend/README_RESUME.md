Resume Analyzer setup

1. Install new dependencies (from backend folder):

```bash
npm install
```

2. Set your Gemini API key in the backend `.env` file at the project root (backend runs `config/env.config.js` which reads `.env`):

```
GEMINI_API_KEY=YOUR_GEMINI_API_KEY_HERE
```

3. Start the backend server (from `backend` folder):

```bash
npm run dev
```

4. Frontend will call the backend endpoint at `/api/resume/analyze`.

Usage notes:
- The backend accepts either a plain-text resume upload (`.txt`) via form field `resume`, or a `text` field containing the resume content.
- For now PDF uploads are not parsed; if you need PDF parsing we can add `pdf-parse` or a similar library.
- Do NOT commit your API key to source control. Keep it only in `.env` on the server or use a secret manager.
