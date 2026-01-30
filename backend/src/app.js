const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const newsRoutes = require('./routes/news.routes');
const assessmentRoutes = require('./routes/assessment.routes');
const emotionRoutes = require('./routes/emotion.routes');
const descriptionRoutes = require('./routes/description.routes');
const resumeRoutes = require('./routes/resume.routes');
const chatbotRoutes = require('./routes/chatbot.routes');

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Public static data (place CSVs under backend/data)
app.use('/data', express.static(path.join(__dirname, '..', 'data')));

app.use('/api/news', newsRoutes);
app.use('/api/assessment', assessmentRoutes);
app.use('/api/emotion', emotionRoutes);
app.use('/api/descriptions', descriptionRoutes);
app.use('/api/resume', resumeRoutes);
app.use('/api/chatbot', chatbotRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
  console.log(`API example: http://localhost:${PORT}/api/news/tech`);
});