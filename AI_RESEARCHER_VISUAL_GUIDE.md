# 🎨 AI Researcher - Visual Guide

## How It Works - User Flow

```
┌─────────────────────────────────────────────────────┐
│         User Visits Career Compass Page             │
│  (Home / Resume Analyzer / Assessment / etc.)       │
└────────────────────┬────────────────────────────────┘
                     │
                     ▼
        ┌────────────────────────────┐
        │  Page Component Mounts      │
        │  (useEffect triggers)       │
        └────────────┬────────────────┘
                     │
                     ▼
        ┌────────────────────────────┐
        │ Calls descriptionService   │
        │ getFeatureDescription()    │
        └────────────┬────────────────┘
                     │
                     ▼
        ┌────────────────────────────────────┐
        │  Frontend Service                  │
        │  Sends HTTP GET to backend         │
        │  /api/descriptions/feature         │
        │  ?feature=resume_analyzer          │
        └────────────┬────────────────────────┘
                     │
                     ▼
     ┌────────────────────────────────────────────┐
     │   Backend: description.controller.js       │
     │   ┌──────────────────────────────────────┐ │
     │   │ 1. Check Cache (24-hour TTL)         │ │
     │   │    ✓ Found? Return cached response   │ │
     │   │    ✗ Not found? Continue...          │ │
     │   └──────────────────────────────────────┘ │
     └────────────┬─────────────────────────────────┘
                  │
                  ▼
     ┌─────────────────────────────────────────────┐
     │  2. Call Groq API                            │
     │     POST /openai/v1/chat/completions        │
     │     Model: Mixtral 8x7b 32K                 │
     │     Prompt: "Write description for..."      │
     └────────────┬────────────────────────────────┘
                  │
                  ▼
     ┌────────────────────────────────────────────┐
     │  3. Groq AI Generates Description           │
     │     (2-5 seconds)                           │
     │     "Upload resumes and compare with..."    │
     └────────────┬────────────────────────────────┘
                  │
                  ▼
     ┌────────────────────────────────────────────┐
     │  4. Cache Description (24 hours)            │
     │     ┌──────────────────────────────────┐   │
     │     │ descriptionCache[feature] = {     │   │
     │     │   text: "description...",         │   │
     │     │   timestamp: Date.now()           │   │
     │     │ }                                 │   │
     │     └──────────────────────────────────┘   │
     └────────────┬────────────────────────────────┘
                  │
                  ▼
     ┌────────────────────────────────────────────┐
     │  5. Return Response to Frontend              │
     │     {                                        │
     │       feature: "resume_analyzer",            │
     │       description: "...",                    │
     │       cached: false                          │
     │     }                                        │
     └────────────┬────────────────────────────────┘
                  │
                  ▼
        ┌────────────────────────────────┐
        │  Frontend Updates Page          │
        │  setAiDescription(desc)         │
        │  <p>{aiDescription}</p>         │
        └────────────┬────────────────────┘
                     │
                     ▼
        ┌────────────────────────────────┐
        │  User Sees AI Description      │
        │  Beautiful, Professional       │
        │  Automatically Generated! ✨   │
        └────────────────────────────────┘
```

---

## Architecture Diagram

```
┌──────────────────────────────────────────────────────────────────────┐
│                         FRONTEND (React)                              │
├──────────────────────────────────────────────────────────────────────┤
│                                                                        │
│  ┌─────────────────────────────────────────────────────────────────┐ │
│  │ Pages (ResumeAnalyzer, Home, Assessment, Emotion, TechNews)     │ │
│  │                                                                   │ │
│  │ useEffect(() => {                                               │ │
│  │   descriptionService.getFeatureDescription('feature_name')      │ │
│  │       .then(desc => setAiDescription(desc))                     │ │
│  │ })                                                               │ │
│  │                                                                   │ │
│  │ <p>{aiDescription}</p>                                          │ │
│  └─────────────────────────────────────────────────────────────────┘ │
│                          ▲                                             │
│                          │                                             │
│  ┌───────────────────────┴─────────────────────────────────────────┐ │
│  │ Service: descriptionService                                     │ │
│  │ - getFeatureDescription(feature)                                │ │
│  │ - getAllDescriptions()                                          │ │
│  │ - HTTP GET /api/descriptions/feature?feature={name}             │ │
│  └───────────────────────┬─────────────────────────────────────────┘ │
│                          │                                             │
└──────────────────────────┼─────────────────────────────────────────────┘
                           │ HTTP
                           │ REST API
                           ▼
┌──────────────────────────────────────────────────────────────────────┐
│                        BACKEND (Express)                              │
├──────────────────────────────────────────────────────────────────────┤
│                                                                        │
│  ┌──────────────────────────────────────────────────────────────┐   │
│  │ Routes: /api/descriptions                                    │   │
│  │ - GET /feature?feature={name}                                │   │
│  │ - GET /all                                                   │   │
│  │ handler → description.controller.js                          │   │
│  └────────────────────────┬─────────────────────────────────────┘   │
│                           │                                           │
│  ┌────────────────────────▼─────────────────────────────────────┐   │
│  │ Controller: description.controller.js                        │   │
│  │                                                               │   │
│  │ getFeatureDescription(req, res, next) {                      │   │
│  │   1. Check descriptionCache                                  │   │
│  │   2. If cached & fresh → Return                              │   │
│  │   3. If not → Call Groq API                                  │   │
│  │   4. Cache result                                            │   │
│  │   5. Return response                                         │   │
│  │ }                                                             │   │
│  └────────────────────────┬─────────────────────────────────────┘   │
│                           │                                           │
└───────────────────────────┼───────────────────────────────────────────┘
                            │ HTTPS
                            │ API Call
                            ▼
┌──────────────────────────────────────────────────────────────────────┐
│                      GROQ API (AI Service)                            │
├──────────────────────────────────────────────────────────────────────┤
│                                                                        │
│  Model: Mixtral 8x7b 32K                                              │
│  Provider: Groq (Free Tier Available)                                 │
│                                                                        │
│  Prompts:                                                              │
│  - "Write description for Resume Analyzer..."                         │
│  - "Write description for Career Assessment..."                       │
│  - "Write description for Emotion Analysis..."                        │
│  - etc.                                                                │
│                                                                        │
│  Response: Professional, engaging 3-4 sentence descriptions           │
│                                                                        │
└──────────────────────────────────────────────────────────────────────┘
```

---

## Data Flow - Step by Step

### Step 1: User Lands on Page
```jsx
// Frontend/src/pages/ResumeAnalyzer.jsx
import descriptionService from '../services/description.service';

useEffect(() => {
  fetchDescription();
}, []);
```

### Step 2: Service Makes API Call
```javascript
// Frontend/src/services/description.service.js
async getFeatureDescription(feature) {
  const response = await fetch(
    'http://localhost:5000/api/descriptions/feature?feature=resume_analyzer'
  );
  return response.json();
}
```

### Step 3: Backend Receives Request
```javascript
// Backend/src/controllers/description.controller.js
const getFeatureDescription = async (req, res, next) => {
  const { feature } = req.query;  // 'resume_analyzer'
  // ... check cache, call Groq, cache result, send response
}
```

### Step 4: Groq AI Generates Content
```javascript
const callGroqAPI = async (prompt) => {
  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${GROQ_API_KEY}` },
    body: JSON.stringify({
      model: 'mixtral-8x7b-32768',
      messages: [{ role: 'user', content: prompt }]
    })
  });
  return response.json();
}
```

### Step 5: Response Returns to Frontend
```json
{
  "feature": "resume_analyzer",
  "description": "Upload resumes and compare with a job description using AI-powered TF-IDF matching. Get accuracy scores, identify matched and missing skills, and receive AI recommendations for improvement.",
  "cached": false
}
```

### Step 6: Display on Page
```jsx
<h1>Resume Analyzer</h1>
<p>{aiDescription}</p>  {/* Shows the AI description */}
```

---

## Caching Strategy Visualization

```
First Request Timeline
─────────────────────────────────────────────────────
0ms    Request arrives
       Cache miss ✗
10ms   Call Groq API
2000ms Groq generates response
       Store in cache
2010ms Return response to user

Second Request (within 24 hours)
─────────────────────────────────────────────────────
0ms    Request arrives
       Cache hit ✓ (stored 1 hour ago)
5ms    Return cached response to user

Time Saved: 1995ms (99.75% faster!)
────────────────────────────────────────────────────
```

---

## Component Integration Example

### Before (Static Description)
```jsx
export default function ResumeAnalyzer() {
  return (
    <div>
      <h1>Resume Analyzer</h1>
      {/* Hardcoded - never changes */}
      <p>Upload resumes and compare with a job description...</p>
    </div>
  );
}
```

### After (AI-Powered Description)
```jsx
export default function ResumeAnalyzer() {
  const [aiDescription, setAiDescription] = useState('Loading...');

  useEffect(() => {
    const fetchDescription = async () => {
      const desc = await descriptionService.getFeatureDescription('resume_analyzer');
      setAiDescription(desc);
    };
    fetchDescription();
  }, []);

  return (
    <div>
      <h1>Resume Analyzer</h1>
      {/* Dynamic AI-generated - professional and engaging */}
      <p>{aiDescription}</p>
    </div>
  );
}
```

---

## Error Handling Flow

```
Request comes in
       │
       ▼
Is GROQ_API_KEY set?
       │
    No│             Yes
       │             │
       ▼             ▼
   Return      Is cache valid?
   Error          │
   500          Yes│          No
                   │           │
                   ▼           ▼
              Return        Call Groq
              Cached        API
              Response      │
                             ▼
                        Did API respond?
                             │
                          No│         Yes
                             │         │
                             ▼         ▼
                        Return    Parse & Cache
                        Default   Response
                        │
                        ▼
                        Return
                        Response
```

---

## Files Relationship Diagram

```
backend/
├── src/
│   ├── app.js                          ← Registers routes
│   │   └── imports descriptionRoutes
│   │
│   ├── routes/
│   │   └── description.routes.js       ← Defines endpoints
│   │       └── calls controller
│   │
│   └── controllers/
│       └── description.controller.js   ← Main logic
│           ├── Cache management
│           └── Groq API calls
│
frontend/
├── src/
│   ├── services/
│   │   └── description.service.js      ← HTTP client
│   │       └── Calls backend endpoints
│   │
│   └── pages/
│       ├── ResumeAnalyzer.jsx          ← Uses service
│       ├── Home.jsx                    ← Uses service
│       ├── Assessment.jsx              ← Uses service
│       ├── Emotion.jsx                 ← Uses service
│       └── TechNews.jsx                ← Uses service
```

---

## API Response Examples

### Single Description Response
```json
{
  "feature": "resume_analyzer",
  "description": "Transform your resume into a powerful career tool with our AI-powered Resume Analyzer. Upload your resume in PDF, DOC, or TXT format and compare it against job descriptions using advanced TF-IDF matching. Get detailed accuracy scores, identify matched and missing skills with visual feedback, and receive specific AI recommendations to strengthen your candidacy.",
  "cached": false,
  "timestamp": 1705262400000
}
```

### All Descriptions Response
```json
{
  "descriptions": {
    "resume_analyzer": "Transform your resume...",
    "assessment": "Discover your ideal career path...",
    "emotion_analysis": "Understand your emotional...",
    "tech_news": "Stay ahead of technology trends...",
    "home": "Career Compass is your comprehensive...",
    "about": "Our mission is to help professionals..."
  },
  "timestamp": 1705262400000
}
```

---

## Performance Characteristics

```
                First Call (No Cache)    Cached Call (24h)
Network:        50-100ms                0-10ms
Groq API:       1500-2000ms             N/A
Processing:     10-50ms                 5-10ms
─────────────────────────────────────────────────
Total Time:     1600-2150ms             5-20ms
                (1.6-2.2 seconds)       (<20 milliseconds)
```

---

This visual guide helps you understand:
✅ How the AI Researcher feature works  
✅ The flow from user to AI and back  
✅ How caching improves performance  
✅ How all components fit together  
✅ The data transformations at each step
