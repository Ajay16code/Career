#!/bin/bash
# AI Researcher Feature - Setup Verification Script

echo "🔍 Career Compass - AI Researcher Setup Verification"
echo "=================================================="
echo ""

# Check backend files
echo "✅ Checking Backend Files..."
if [ -f "backend/src/controllers/description.controller.js" ]; then
  echo "   ✓ description.controller.js exists"
else
  echo "   ✗ description.controller.js missing"
fi

if [ -f "backend/src/routes/description.routes.js" ]; then
  echo "   ✓ description.routes.js exists"
else
  echo "   ✗ description.routes.js missing"
fi

# Check frontend files
echo ""
echo "✅ Checking Frontend Files..."
if [ -f "frontend/src/services/description.service.js" ]; then
  echo "   ✓ description.service.js exists"
else
  echo "   ✗ description.service.js missing"
fi

# Check updated pages
if grep -q "descriptionService" "frontend/src/pages/ResumeAnalyzer.jsx" 2>/dev/null; then
  echo "   ✓ ResumeAnalyzer.jsx updated"
else
  echo "   ✗ ResumeAnalyzer.jsx not updated"
fi

if grep -q "descriptionService" "frontend/src/pages/Home.jsx" 2>/dev/null; then
  echo "   ✓ Home.jsx updated"
else
  echo "   ✗ Home.jsx not updated"
fi

if grep -q "descriptionService" "frontend/src/pages/Assessment.jsx" 2>/dev/null; then
  echo "   ✓ Assessment.jsx updated"
else
  echo "   ✗ Assessment.jsx not updated"
fi

if grep -q "descriptionService" "frontend/src/pages/Emotion.jsx" 2>/dev/null; then
  echo "   ✓ Emotion.jsx updated"
else
  echo "   ✗ Emotion.jsx not updated"
fi

if grep -q "descriptionService" "frontend/src/pages/TechNews.jsx" 2>/dev/null; then
  echo "   ✓ TechNews.jsx updated"
else
  echo "   ✗ TechNews.jsx not updated"
fi

# Check app.js
echo ""
echo "✅ Checking Backend Configuration..."
if grep -q "descriptionRoutes" "backend/src/app.js" 2>/dev/null; then
  echo "   ✓ Routes registered in app.js"
else
  echo "   ✗ Routes not registered in app.js"
fi

# Check GROQ API Key
echo ""
echo "✅ Checking Environment Variables..."
if [ -z "$GROQ_API_KEY" ]; then
  echo "   ⚠ GROQ_API_KEY not set in environment"
  echo "   → Add to .env file: GROQ_API_KEY=your_key"
else
  echo "   ✓ GROQ_API_KEY is set"
fi

echo ""
echo "=================================================="
echo "✨ Setup Verification Complete!"
echo ""
echo "📝 Next Steps:"
echo "1. Ensure GROQ_API_KEY is set in .env"
echo "2. Start backend: npm start (in backend folder)"
echo "3. Start frontend: npm run dev (in frontend folder)"
echo "4. Visit pages to see AI-generated descriptions"
echo ""
echo "📖 Documentation: See AI_RESEARCHER_GUIDE.md"
echo "=================================================="
