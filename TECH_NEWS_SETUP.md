# 📰 Tech News Setup - Complete Guide

## ✅ What's Been Done

Your Tech News feature is now **fully automated** with the newsapi.ai API!

### Features:
✅ **Daily Tech News** - Automatic updates every 12 hours
✅ **Images** - Beautiful article thumbnails
✅ **3 Categories** - Tech, AI, Careers news
✅ **Smart Caching** - Efficient API usage
✅ **Responsive Design** - Works on all devices
✅ **Hover Effects** - Interactive cards

---

## 🔧 Configuration

### API Key Added:
```
NEWSAPI_KEY=225e7f3d-0fb3-4563-88d6-41faa3d29cb3
```
(Already in `.env` file ✅)

---

## 🚀 How to Use

### 1. **Restart Backend**
```bash
cd backend
npm run dev
```

### 2. **Refresh Frontend**
- Go to http://localhost:5173
- Click "Tech News" in navbar

### 3. **Browse News**
- Click category buttons: 💻 Tech | 🤖 AI | 💼 Careers
- Click "Read More" to open full article
- Images load automatically

---

## 📊 What Happens

### Backend Flow:
```
User clicks category
    ↓
Frontend sends request to backend
    ↓
Backend checks cache (12 hour duration)
    ↓
If cache fresh: Return cached articles
If cache old: Fetch fresh from newsapi.ai
    ↓
Parse & return articles with images
    ↓
Frontend displays beautiful cards
```

### Automatic Updates:
- **First request** → Fetches fresh news (takes 1-2 seconds)
- **Next 12 hours** → Returns cached (instant)
- **After 12 hours** → Fetches fresh again automatically

---

## 📋 Available Categories

### 1. **Tech News** (💻)
- Query: `technology OR software OR development OR programming`
- Gets latest tech updates, releases, tutorials

### 2. **AI & ML** (🤖)
- Query: `artificial intelligence OR machine learning OR AI OR deep learning OR neural networks`
- Gets AI breakthroughs, ML tools, research

### 3. **Career News** (💼)
- Query: `careers OR jobs OR employment OR tech jobs OR developer jobs`
- Gets job market trends, hiring news, career tips

---

## 🎨 UI Features

### **Beautiful Card Design:**
- ✅ Article image at top
- ✅ Source name & publication date
- ✅ Article title & description
- ✅ "Read More" link
- ✅ Hover animation effect
- ✅ Responsive grid layout

### **Category Buttons:**
- Click to switch categories
- Shows selected category in blue
- Other categories in gray

### **Responsive Grid:**
- Desktop: 3-4 columns
- Tablet: 2-3 columns
- Mobile: 1 column

---

## 📡 API Details

### newsapi.ai Endpoint:
```
POST https://newsapi.ai/api/v1/article/query
```

### Request Format:
```json
{
  "query": "technology OR software",
  "size": 10,
  "sortBy": "date"
}
```

### Response Includes:
- `title` - Article headline
- `description` - Summary
- `url` - Full article link
- `image` - Article thumbnail
- `source.name` - News source
- `dateTime` - Publication date

---

## ⚙️ Customization

### Change Cache Duration:
File: `backend/src/controllers/news.controller.js`

```javascript
// Line 10: Change 12 hours to different duration
const CACHE_DURATION = 12 * 60 * 60 * 1000; // milliseconds

// Examples:
// 1 hour: 1 * 60 * 60 * 1000
// 6 hours: 6 * 60 * 60 * 1000
// 24 hours: 24 * 60 * 60 * 1000
```

### Change Article Count:
File: `backend/src/controllers/news.controller.js`

```javascript
// Line 28: Change "size": 10 to different number
size: 10  // Gets 10 articles per category
// Change to 20, 50, etc. for more articles
```

### Add New Categories:
File: `backend/src/controllers/news.controller.js`

```javascript
// Add new export function like:
exports.fetchBlockchain = async (req, res) => {
  const articles = await fetchNewsFromAPI('blockchain OR cryptocurrency OR web3');
  res.json({ articles, category: 'blockchain' });
};
```

Then add button in frontend `TechNews.jsx`.

---

## 🔍 How It Works Technically

### Backend Stack:
- **Node.js/Express** - Server
- **newsapi.ai API** - News data source
- **Caching** - In-memory cache for efficiency
- **Fetch API** - HTTP requests

### Frontend Stack:
- **React** - UI framework
- **State Management** - React hooks (useState, useEffect)
- **CSS Grid** - Responsive layout
- **Event Handlers** - Click/hover effects

### Data Flow:
```
newsapi.ai (News source)
    ↓
Backend API (Process & cache)
    ↓
Frontend React (Display beautifully)
    ↓
User sees articles with images
```

---

## ✅ Testing

### Test 1: Load Tech News
1. Click "Tech News" navbar
2. Click "💻 Tech News" button
3. Should see articles with images
4. Wait ~2 seconds for API response

### Test 2: Switch Categories
1. Click "🤖 AI & ML" button
2. Articles change to AI news
3. Images load for each article

### Test 3: Click Article
1. Click "Read More →"
2. Opens full article in new tab
3. Verify content matches

### Test 4: Caching Works
1. Refresh page (F5)
2. Click same category
3. Articles load instantly (from cache)

---

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| No articles show | Check API key in `.env`, restart backend |
| Images not loading | Normal - some articles may not have images |
| "Unable to load news" error | API rate limit reached, try again later |
| Very slow loading | First load takes 1-2s (API call), second load is instant |
| Categories not switching | Check browser console for errors, refresh page |

---

## 📈 Future Enhancements

Optional improvements:
- [ ] Search functionality
- [ ] Save favorite articles
- [ ] Share article links
- [ ] Filter by date range
- [ ] Add more categories
- [ ] Notification system for new articles
- [ ] Dark mode
- [ ] Read time estimates

---

## 📞 Support

**If something doesn't work:**
1. Check backend is running: `npm run dev`
2. Verify API key in `.env`
3. Check browser console (F12)
4. Restart both backend and frontend
5. Clear browser cache (Ctrl+Shift+Delete)

---

## 🎉 You're All Set!

Your Tech News feature is now:
✅ Fully automated
✅ Shows images
✅ Updates daily
✅ Caches efficiently
✅ Responds instantly

**Go click "Tech News" and enjoy! 📰**
