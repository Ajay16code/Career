# 🚀 AI Researcher - Quick Start Guide

Get AI-powered descriptions running in **5 minutes**!

---

## ⚡ 5-Minute Setup

### Step 1: Get Your Groq API Key (1 minute)
```bash
1. Go to https://console.groq.com
2. Sign up or login
3. Create API key
4. Copy the key
```

### Step 2: Set Environment Variable (1 minute)
```bash
# Navigate to backend folder
cd career-compass/backend

# Create/edit .env file
# Add this line:
GROQ_API_KEY=your_api_key_here
```

### Step 3: Start Backend (1 minute)
```bash
cd career-compass/backend
npm start
# You should see: ✅ Server running on port 5000
```

### Step 4: Start Frontend (1 minute)
```bash
# In a new terminal
cd career-compass/frontend
npm run dev
# You should see: ➜  Local:   http://localhost:5173
```

### Step 5: See It Working (1 minute)
```
1. Open http://localhost:5173
2. Click "Resume Analyzer" 
3. Watch AI description load! ✨
```

---

## 🧪 Quick Test

### Test Single Description
```bash
curl "http://localhost:5000/api/descriptions/feature?feature=resume_analyzer"
```

Expected response:
```json
{
  "feature": "resume_analyzer",
  "description": "AI-generated description...",
  "cached": false
}
```

### Test All Descriptions
```bash
curl "http://localhost:5000/api/descriptions/all"
```

---

## 📍 What You Should See

### On Home Page
✅ Feature cards show AI-generated descriptions  
✅ No more "placeholder" text  
✅ Professional, engaging content  

### On Resume Analyzer
✅ Page subtitle is AI description  
✅ Describes TF-IDF matching and accuracy scores  
✅ Explains skill gap analysis  

### On Assessment Page
✅ Shows description of career assessment  
✅ Explains what the test measures  

### On Emotion Analysis Page
✅ Describes emotional intelligence value  
✅ Explains career-emotion connection  

### On Tech News Page
✅ Describes industry trend tracking  
✅ Explains market relevance  

---

## ❓ Troubleshooting

### "Failed to fetch description"
```
✓ Check: Backend is running (npm start in backend folder)
✓ Check: GROQ_API_KEY is set in .env
✓ Check: Port 5000 is not blocked
```

### "GROQ_API_KEY not configured"
```
✓ Check: .env file has GROQ_API_KEY=...
✓ Check: No spaces around =
✓ Check: Backend restarted after adding key
```

### "Loading..." appears forever
```
✓ Check: Backend console for errors
✓ Check: Network tab in DevTools
✓ Check: API endpoint returns 200 status
```

### Always shows default description
```
✓ Check: console.log in browser DevTools
✓ Check: Backend logs for Groq API errors
✓ Check: GROQ_API_KEY is valid
✓ Check: Internet connection working
```

---

## 📊 Performance Check

### First Request
Expected time: 1.5-2.5 seconds

### Subsequent Requests
Expected time: <100ms (cached)

### Console Check
```javascript
// Open browser console (F12)
// Navigate to page
// You should see:
// ✓ API call completes
// ✓ Description appears
// ✓ No errors in console
```

---

## 🎯 Features with AI Descriptions

| Page | Status | Description |
|------|--------|---|
| Resume Analyzer | ✅ | Resume matching & skill analysis |
| Career Assessment | ✅ | Aptitude & interest discovery |
| Emotion Analysis | ✅ | Emotional intelligence assessment |
| Tech News | ✅ | Industry trends & opportunities |
| Home | ✅ | All feature cards updated |

---

## 📁 Files Involved

```
✅ Created:
  - backend/src/controllers/description.controller.js
  - backend/src/routes/description.routes.js
  - frontend/src/services/description.service.js
  - AI_RESEARCHER_GUIDE.md
  - AI_RESEARCHER_IMPLEMENTATION.md
  - AI_RESEARCHER_VISUAL_GUIDE.md

✅ Updated:
  - backend/src/app.js
  - frontend/src/pages/ResumeAnalyzer.jsx
  - frontend/src/pages/Home.jsx
  - frontend/src/pages/Assessment.jsx
  - frontend/src/pages/Emotion.jsx
  - frontend/src/pages/TechNews.jsx
```

---

## 🔄 How Caching Works

```
Visit Page 1st Time: 2 seconds (Groq AI generates)
Visit Page 2nd Time: <100ms (From cache)
Visit Page After 24h: 2 seconds (Cache expired, regenerate)
```

**Benefit**: Fast loads after first visit!

---

## 💡 Tips & Tricks

### See Cached vs Fresh
Open DevTools Network tab → Look for responses:
- `cached: false` = Fresh from Groq AI
- `cached: true` = Served from cache

### Clear Cache
Restart backend server:
```bash
npm start  # Clears in-memory cache
```

### Force Fresh Description
```javascript
// In browser console:
fetch('http://localhost:5000/api/descriptions/all')
  .then(r => r.json())
  .then(d => console.log(d))
```

### Monitor API Calls
```bash
# In backend terminal, you'll see:
✓ Generating description for feature: resume_analyzer
✓ Got AI analysis from Groq...
✓ Returning cached description...
```

---

## 🚀 Next Steps

### Add to More Pages
See [AI_RESEARCHER_GUIDE.md](AI_RESEARCHER_GUIDE.md) → "How to Use" section

### Customize Prompts
Edit `backend/src/controllers/description.controller.js`:
```javascript
const prompts = {
  your_feature: `Custom prompt...`  // Change this
};
```

### Monitor Performance
Use browser DevTools Network tab to watch API calls

### Deploy to Production
Same setup, just ensure:
- GROQ_API_KEY is set on server
- Both backend and frontend are deployed
- CORS is configured correctly

---

## ✅ Verification Checklist

- [ ] GROQ_API_KEY is set
- [ ] Backend runs without errors
- [ ] Frontend runs without errors
- [ ] Home page loads with descriptions
- [ ] Resume Analyzer page loads with descriptions
- [ ] Other pages load with descriptions
- [ ] No errors in browser console
- [ ] API calls complete in 2 seconds (first time)
- [ ] Cache is working (<100ms second time)

---

## 🎓 What You're Using

- **Groq API**: Free tier with 30 req/min
- **Mixtral 8x7b**: State-of-the-art open-source LLM
- **TF-IDF**: Classic NLP algorithm (Resume Analyzer uses this)
- **React Hooks**: Modern frontend patterns
- **Express Caching**: Performance optimization

---

## 📞 Need Help?

1. **Check Documentation**: [AI_RESEARCHER_GUIDE.md](AI_RESEARCHER_GUIDE.md)
2. **Visual Guide**: [AI_RESEARCHER_VISUAL_GUIDE.md](AI_RESEARCHER_VISUAL_GUIDE.md)
3. **Full Details**: [AI_RESEARCHER_IMPLEMENTATION.md](AI_RESEARCHER_IMPLEMENTATION.md)
4. **Console Logs**: Check terminal and browser console for errors
5. **Network Tab**: Check API responses in DevTools

---

## 🎉 You're All Set!

Visit http://localhost:5173 and watch AI descriptions appear on every page! ✨

---

**Status**: ✅ Ready to go!  
**Setup Time**: ~5 minutes  
**Complexity**: Easy  
**Support**: Full documentation included
