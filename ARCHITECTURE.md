# Resume Analyzer - Architecture & Flow Diagrams

## System Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                           USER BROWSER                            │
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐    │
│  │           React Frontend (Vite)                          │    │
│  │                                                          │    │
│  │  ┌──────────────────────────────────────────────────┐    │    │
│  │  │  ResumeAnalyzer Component                        │    │    │
│  │  │  - File Input (Upload Resume)                    │    │    │
│  │  │  - Textarea (Paste Job Description)              │    │    │
│  │  │  - Submit Button                                 │    │    │
│  │  │  - Results Display                               │    │    │
│  │  └──────────────────────────────────────────────────┘    │    │
│  └──────────────────────────────────────────────────────────┘    │
│                           ↑    ↓                                  │
│                    (Request/Response)                             │
│                      JSON over HTTP                               │
└──────────────────────────────────────────────────────────────────┘

                            ↕ API Call

┌──────────────────────────────────────────────────────────────────┐
│                    NODE.JS BACKEND (Express)                      │
│                                                                   │
│  POST /api/resume/analyze-match                                  │
│  │                                                               │
│  ├─→ [1. Input Validation]                                       │
│  │   - Check job description length                              │
│  │   - Validate resume data structure                            │
│  │                                                               │
│  ├─→ [2. TF-IDF Processing]                                      │
│  │   - calculateTFIDF()                                           │
│  │   - extractKeywords()                                          │
│  │   - cosineSimilarity()                                         │
│  │   Result: Similarity scores                                    │
│  │                                                               │
│  ├─→ [3. Keyword Analysis]                                       │
│  │   - Extract 25 keywords from job description                  │
│  │   - Extract 25 keywords from resume                           │
│  │   - Compare: matched vs missing                               │
│  │   Result: Skill gap data                                       │
│  │                                                               │
│  ├─→ [4. Groq AI Analysis] ────────────┐                          │
│  │   - callGroqAPI()                   │                          │
│  │   - Send: job + resume + keywords   │                          │
│  │   - Receive: JSON analysis          │                          │
│  │   Result: AI recommendations        │                          │
│  │                                     │ (Network Call)           │
│  └─→ [5. Result Compilation]           │                          │
│      - Combine all results             │                          │
│      - Format JSON response            │                          │
│      - Send to frontend                │                          │
│                                         │                          │
│                                     ┌───┘                          │
│                                     ↓                              │
└──────────────────────────────────────────────────────────────────┘
                                      │
                                    (HTTP)
                                      │
                           ┌──────────↓──────────┐
                           │  GROQ Cloud API     │
                           │  Mixtral 8x7b 32K   │
                           │  Model              │
                           └─────────────────────┘
```

## Data Processing Flow

```
INPUT STAGE
═══════════
┌─────────────────────────────────────────┐
│ User Uploads File(s) & Job Description  │
└────────────────┬────────────────────────┘
                 ↓
         [Frontend Processing]
         - Read files as text
         - Validate file types
         - Prepare JSON payload
                 ↓
          (Send to Backend)

BACKEND PROCESSING STAGE 1: VALIDATION
═════════════════════════════════════════
                 ↓
    ┌────────────────────────┐
    │ Validate Input Data    │
    │ - Min 10 chars for JD  │
    │ - Resume has text      │
    │ - Proper structure     │
    └────────────┬───────────┘
                 ↓ (Valid)

BACKEND PROCESSING STAGE 2: TF-IDF MATCHING
═════════════════════════════════════════════
                 ↓
    ┌─────────────────────────────────┐
    │ TF-IDF Similarity Analysis       │
    │                                  │
    │ [Tokenization Phase]             │
    │ - Split into words               │
    │ - Convert to lowercase           │
    │ - Calculate term frequencies     │
    │                                  │
    │ [Vector Creation Phase]          │
    │ - Calculate IDF (inverse doc freq)
    │ - Create TF-IDF vectors          │
    │                                  │
    │ [Similarity Phase]               │
    │ - Compute cosine similarity      │
    │ - Get scores 0.0 - 1.0           │
    │                                  │
    └────────────┬────────────────────┘
                 ↓
         Output: Match Scores
         Resume 1: 0.82 (82%)
         Resume 2: 0.71 (71%)

BACKEND PROCESSING STAGE 3: KEYWORD EXTRACTION
═══════════════════════════════════════════════
                 ↓
    ┌──────────────────────────────────┐
    │ Keyword Extraction               │
    │                                   │
    │ From Job Description:             │
    │ ├─ Remove stopwords               │
    │ ├─ Filter words < 3 chars         │
    │ ├─ Calculate frequency            │
    │ └─ Get top 25: [react, nodejs...] │
    │                                   │
    │ From Resume:                      │
    │ ├─ Same process                   │
    │ └─ Get top 25: [react, node...]   │
    │                                   │
    │ Comparison:                       │
    │ ├─ Matched: [react, node]         │
    │ └─ Missing: [docker, graphql]     │
    │                                   │
    └────────────┬─────────────────────┘
                 ↓
         Output: Keyword Analysis
         Matched Skills: 5
         Missing Skills: 8

BACKEND PROCESSING STAGE 4: AI ANALYSIS
═══════════════════════════════════════
                 ↓
    ┌──────────────────────────────────────┐
    │ Prepare Groq Prompt                   │
    │                                       │
    │ Include:                              │
    │ - Job description (full)              │
    │ - Resume (first 2000 chars)           │
    │ - Matched skills list                 │
    │ - Missing skills list                 │
    │ - JSON response format request        │
    │                                       │
    └──────────────┬───────────────────────┘
                   ↓
    ┌──────────────────────────────────────┐
    │ Call Groq API                         │
    │ - POST to Groq endpoint               │
    │ - Send prompt + parameters            │
    │ - Model: mixtral-8x7b-32768           │
    │ - Max tokens: 1500                    │
    │ - Temperature: 0.7                    │
    │                                       │
    │ Response (JSON):                      │
    │ {                                     │
    │   "accuracy_score": 82,               │
    │   "accuracy_message": "...",          │
    │   "skill_gap": "...",                 │
    │   "ai_recommendations": "...",        │
    │   "summary": "..."                    │
    │ }                                     │
    │                                       │
    └──────────────┬───────────────────────┘
                   ↓
         Output: AI Analysis Data
         (JSON with recommendations)

BACKEND PROCESSING STAGE 5: COMPILATION
═══════════════════════════════════════
                 ↓
    ┌─────────────────────────────────┐
    │ Compile Final Response           │
    │                                  │
    │ Combine:                         │
    │ ├─ TF-IDF scores                │
    │ ├─ Keyword analysis             │
    │ ├─ AI recommendations           │
    │ └─ Matched vs missing skills    │
    │                                  │
    │ Format for frontend              │
    │ Structure results clearly        │
    │                                  │
    └────────────┬─────────────────────┘
                 ↓
    (Send JSON Response to Frontend)

FRONTEND DISPLAY STAGE
═════════════════════
                 ↓
    ┌──────────────────────────────────┐
    │ Parse JSON Response              │
    │ Render Results UI:               │
    │                                  │
    │ ┌──────────────────────────────┐ │
    │ │ 82%  MATCH SCORE (Big Blue)  │ │
    │ │      Excellent alignment!     │ │
    │ └──────────────────────────────┘ │
    │                                  │
    │ ┌──────────────────────────────┐ │
    │ │ Resume Rankings              │ │
    │ │ [████████░░] 82% - resume.txt│ │
    │ └──────────────────────────────┘ │
    │                                  │
    │ ┌──────────────────────────────┐ │
    │ │ ✓ Matched Skills (GREEN)     │ │
    │ │ [React][Node][JavaScript]    │ │
    │ └──────────────────────────────┘ │
    │                                  │
    │ ┌──────────────────────────────┐ │
    │ │ ✗ Missing Skills (PINK)      │ │
    │ │ [Docker][GraphQL][AWS]       │ │
    │ └──────────────────────────────┘ │
    │                                  │
    │ ┌──────────────────────────────┐ │
    │ │ 🎯 Skill Gap Analysis        │ │
    │ │ (Yellow Box)                 │ │
    │ │ Missing Docker and GraphQL...│ │
    │ └──────────────────────────────┘ │
    │                                  │
    │ ┌──────────────────────────────┐ │
    │ │ 💡 Recommendations (GREEN)   │ │
    │ │ 1. Add Docker projects       │ │
    │ │ 2. Include GraphQL example   │ │
    │ │ 3. Highlight AWS deployment  │ │
    │ └──────────────────────────────┘ │
    │                                  │
    └──────────────────────────────────┘
                 ↓
         User sees beautiful
         results with
         actionable advice!
```

## Accuracy Calculation Formula

```
┌─────────────────────────────────────────────────────┐
│ Final Accuracy Score Calculation                    │
├─────────────────────────────────────────────────────┤
│                                                     │
│  Method 1: TF-IDF Similarity                       │
│  ├─ How: Cosine similarity between vectors         │
│  ├─ Range: 0.0 (no match) to 1.0 (perfect match)  │
│  ├─ Weight: 40%                                     │
│  └─ Formula: cosine(job_vector, resume_vector)    │
│                                                     │
│  Method 2: Keyword Match Ratio                     │
│  ├─ How: Matched keywords / Total job keywords     │
│  ├─ Range: 0.0 to 1.0                              │
│  ├─ Weight: 30%                                     │
│  └─ Formula: matched_count / total_keywords        │
│                                                     │
│  Method 3: AI Analysis Score                       │
│  ├─ How: Direct score from Groq model              │
│  ├─ Range: 0 to 100 (converted to 0.0-1.0)         │
│  ├─ Weight: 30%                                     │
│  └─ Formula: groq_score / 100                      │
│                                                     │
├─────────────────────────────────────────────────────┤
│                                                     │
│  FINAL SCORE = (TF_IDF × 0.40) +                   │
│                (KEYWORD × 0.30) +                   │
│                (AI_SCORE × 0.30)                    │
│                                                     │
│  Example:                                           │
│  - TF-IDF: 0.85 × 40% = 0.34                       │
│  - Keyword: 0.75 × 30% = 0.225                     │
│  - AI: 0.80 × 30% = 0.24                           │
│  ─────────────────────────────                     │
│  Final: 0.805 = 80.5% ≈ 81%                        │
│                                                     │
│  Display: "81% - Excellent Match!"                 │
│                                                     │
└─────────────────────────────────────────────────────┘
```

## Response Time Breakdown

```
┌────────────────────────────────────────────┐
│ Total Analysis Time: ~3-7 seconds          │
├────────────────────────────────────────────┤
│                                            │
│ [0-0.1s]   Input validation                │
│            ▓▓                              │
│                                            │
│ [0.1-0.2s] TF-IDF calculation              │
│            ▓▓▓▓▓▓▓▓                        │
│                                            │
│ [0.2-0.3s] Keyword extraction              │
│            ▓▓▓▓▓                           │
│                                            │
│ [0.3-0.5s] Groq API network latency        │
│            ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓              │
│                                            │
│ [0.5-5.0s] Groq model processing           │
│            ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓   │
│                                            │
│ [5.0-5.5s] Response parsing                │
│            ▓▓▓▓                            │
│                                            │
│ [5.5-5.7s] Frontend rendering              │
│            ▓▓▓▓                            │
│                                            │
└────────────────────────────────────────────┘

Most time spent in: Groq API inference
```

## Component Interaction Diagram

```
┌─────────────────────────────────────────────────┐
│  ResumeAnalyzer.jsx                             │
│  ┌──────────┐      ┌──────────┐                 │
│  │   State: │      │  Methods:│                 │
│  │ • files  │      │ • submit │                 │
│  │ • result │      │ • handle │                 │
│  │ • error  │      │   Changes│                 │
│  │ • loading│      │          │                 │
│  └──────────┘      └──────────┘                 │
└──────────┬─────────────────────────────────────┘
           │ (fetch)
           ↓
┌──────────────────────────────────────────────────┐
│  Express Route Handler                           │
│  POST /api/resume/analyze-match                  │
│  ┌────────────────────────────────────────────┐  │
│  │ resume.controller.js                       │  │
│  │ ┌──────────────────────────────────────┐   │  │
│  │ │ analyzeResumeMatch()                 │   │  │
│  │ │ ├─ calculateTFIDF()                  │   │  │
│  │ │ ├─ cosineSimilarity()                │   │  │
│  │ │ ├─ extractKeywords()                 │   │  │
│  │ │ └─ callGroqAPI()                     │   │  │
│  │ └──────────────────────────────────────┘   │  │
│  └────────────────────────────────────────────┘  │
└──────────┬─────────────────────────────────────┘
           │ (Groq)
           ↓
    ┌─────────────────┐
    │ Groq API Server │
    │ Mixtral 8x7b    │
    └─────────────────┘
```

---

**This architecture ensures:**
- Fast semantic matching (TF-IDF)
- Intelligent AI analysis (Groq)
- Comprehensive skill gap analysis
- Actionable recommendations
- Responsive user experience
