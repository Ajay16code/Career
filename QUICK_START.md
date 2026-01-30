# Quick Start Guide - Resume Analyzer

## 🎯 What Does It Do?

Upload a resume + paste a job description → Get:
- **Match Score** (0-100%)
- **Skills You Have** ✓
- **Skills You're Missing** ✗
- **Specific Recommendations** 💡

## 🚀 Running the Application

### Option 1: Manual Start
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend  
cd frontend
npm run dev
```

### Option 2: Docker (if configured)
```bash
docker-compose up
```

## 🧪 Test It Quickly

1. **Go to**: http://localhost:5173
2. **Click**: Resume Analyzer (in navbar)
3. **Paste** this job description:
```
We need a React developer with Node.js experience, 
MongoDB database skills, and Docker containerization knowledge.
```

4. **Upload** your resume file (.txt, .pdf, .docx)
5. **Click**: "Analyze & Match"
6. **See Results**: Match %, skills, recommendations

## 📊 Understanding Results

| Section | Meaning |
|---------|---------|
| Blue Box (82%) | Overall match accuracy |
| Green Tags | Skills from job description found in resume |
| Pink Tags | Important keywords missing from resume |
| Yellow Box | Detailed explanation of skill gaps |
| Green Box | Specific recommendations to improve resume |

## 🔧 How It Works

```
Resume File
    ↓
[TF-IDF Algorithm] - Semantic matching
    ↓
[Keyword Extraction] - What skills match
    ↓
[Groq AI] - Intelligent analysis
    ↓
[Match Score + Recommendations]
```

## ⚙️ Configuration

**Required**: GROQ_API_KEY in `.env` (Already set ✅)

## 🐛 Troubleshooting

| Problem | Solution |
|---------|----------|
| "Server error" | Check if backend is running on port 5000 |
| Upload fails | Make sure file is .txt, .pdf, .doc, or .docx |
| No recommendations | Job description too short (min 10 characters) |
| Slow analysis | Groq API calls take 2-5 seconds (normal) |

## 📱 Supported File Types

- ✅ .txt (plain text)
- ✅ .pdf (PDF documents)
- ✅ .doc (Word documents)
- ✅ .docx (Modern Word)

## 🎓 Example Workflow

```
BEFORE using Resume Analyzer:
- Resume has 60% of required skills
- Missing: Docker, GraphQL, AWS
- Not sure what's missing

↓ Upload resume + paste job

AFTER using Resume Analyzer:
- Accuracy: 60%
- Missing: Docker, GraphQL, AWS (clearly shown)
- Recommendations: Add these 3 skills with examples
- Next Steps: Clear action items

Result: More targeted resume improvement ✓
```

## 💼 Use Cases

1. **Job Seeker**: Before applying, optimize resume for specific job
2. **Career Coach**: Show clients what's missing objectively
3. **HR Person**: Screen candidates quickly
4. **Student**: Learn what skills employers want
5. **Career Changer**: Find skill gaps for new industry

## 📈 Key Metrics

- **Accuracy Range**: 0-100%
- **Response Time**: 2-6 seconds
- **Supported Resumes**: Unlimited (one at a time)
- **Languages**: English (best results)

## 🎯 Tips for Best Results

1. **Job Description**: Copy full job posting (100+ words recommended)
2. **Resume**: Include all relevant skills and experience
3. **Keywords**: Use industry standard terms (React not "FaceBook Library")
4. **Length**: Resumes with 500+ characters work best

## 💡 Common Questions

**Q: How is accuracy calculated?**
A: Combination of TF-IDF similarity (40%), keyword matching (30%), and AI analysis (30%)

**Q: Can I upload multiple resumes?**
A: Yes! Upload multiple files and it will rank them all

**Q: Will my resume be saved?**
A: No, all data processed server-side only, nothing stored

**Q: How long does analysis take?**
A: Typically 2-6 seconds (mostly Groq API time)

**Q: Can it handle PDF files?**
A: Yes, with automatic text extraction

## 🚀 Next Steps

1. Open http://localhost:5173
2. Go to Resume Analyzer
3. Try with sample resume + job description
4. Check results
5. Follow recommendations
6. Re-upload improved resume
7. See accuracy increase!

## 📚 Full Documentation

See `IMPLEMENTATION_SUMMARY.md` for detailed technical documentation.

---

**Happy Optimizing! 🎉**
