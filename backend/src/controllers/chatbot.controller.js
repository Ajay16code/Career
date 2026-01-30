// AI-powered empathetic chatbot for Career Compass conversations
const fs = require('fs');
const path = require('path');

let qaData = [];
try {
  const csvPath = path.join(__dirname, '../../data/chatbot_qa.csv');
  const csvContent = fs.readFileSync(csvPath, 'utf8');
  const lines = csvContent.split('\n').slice(1); // skip header
  qaData = lines.map(line => {
    const parts = line.split(',');
    const question = parts[0]?.trim();
    const answer = parts.slice(1).join(',').trim(); // in case answer has commas
    return { question, answer };
  }).filter(item => item.question && item.answer);
} catch (error) {
  console.error('Error loading Q&A data:', error);
}

const chatbots = {
  career_advice: {
    intents: [
      {
        tag: 'greeting',
        patterns: ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening'],
        responses: [
          'Hello! How are you feeling today? I\'m here to support you on your career journey.',
          'Hi there! It\'s wonderful to connect with you. How are you doing emotionally?',
          'Hey! I\'m glad you reached out. How are you feeling right now?'
        ]
      },
      {
        tag: 'feeling_good',
        patterns: ['good', 'great', 'excellent', 'amazing', 'fantastic', 'wonderful', 'happy', 'excited'],
        responses: [
          'That\'s wonderful to hear! It\'s great that you\'re feeling positive. How can I support your career goals today?',
          'I\'m so glad you\'re feeling good! Positive energy is key to career success. What would you like to work on?',
          'Excellent! Your positive mindset will serve you well in your career journey. What can I help you with?'
        ]
      },
      {
        tag: 'feeling_stressed',
        patterns: ['stressed', 'overwhelmed', 'anxious', 'worried', 'nervous', 'scared', 'tired', 'exhausted'],
        responses: [
          'I hear you, and it\'s completely normal to feel stressed about career changes. You\'re not alone in this. What\'s causing you the most stress right now?',
          'Career transitions can be overwhelming, and it\'s okay to feel anxious. Take a deep breath - you\'ve got this. How can I help ease your concerns?',
          'I understand feeling overwhelmed - it\'s a big journey. Remember to be kind to yourself. What specific aspect is worrying you most?'
        ]
      },
      {
        tag: 'feeling_sad',
        patterns: ['sad', 'depressed', 'down', 'unhappy', 'discouraged', 'hopeless', 'lonely'],
        responses: [
          'I\'m really sorry you\'re feeling this way. Your feelings are valid, and it\'s brave of you to reach out. Would you like to talk about what\'s bringing you down?',
          'It sounds like you\'re going through a tough time, and that\'s okay. You don\'t have to face this alone. What\'s been weighing on your heart?',
          'I hear the sadness in your words, and I want you to know that it\'s temporary. You matter, and there are people who care about you. How can I support you right now?'
        ]
      },
      {
        tag: 'job_search',
        patterns: ['how to find a job', 'job search tips', 'looking for work', 'unemployed', 'need job'],
        responses: [
          'Finding the right job can be challenging, but you have valuable skills and experiences. Let\'s break this down together. What field interests you most?',
          'Job searching can feel daunting, but remember that every "no" brings you closer to the right "yes." What kind of work are you passionate about?',
          'You\'re taking an important step by seeking new opportunities. Let\'s create a plan together. What skills do you enjoy using most?'
        ]
      },
      {
        tag: 'resume_help',
        patterns: ['help with resume', 'resume tips', 'improve my resume', 'cv help'],
        responses: [
          'Your resume tells your story - let\'s make it compelling! Focus on your achievements and how they benefit employers. What\'s your current role?',
          'A great resume highlights your unique value. I\'d be happy to guide you through making yours shine. What accomplishments are you most proud of?',
          'Resume writing can be tricky, but you have more experience than you think. Let\'s identify your key strengths together. What work have you done recently?'
        ]
      },
      {
        tag: 'interview_prep',
        patterns: ['interview preparation', 'interview tips', 'how to prepare for interview', 'interview anxiety'],
        responses: [
          'Interviews can be nerve-wracking, but preparation builds confidence. You\'ve got this! What position are you interviewing for?',
          'Remember, interviews are conversations, not interrogations. You have valuable insights to share. What concerns you most about the interview?',
          'Preparation is key, and you\'re already taking a great step. Let\'s practice together. What questions worry you most?'
        ]
      },
      {
        tag: 'career_change',
        patterns: ['change career', 'switch jobs', 'new career path', 'career transition'],
        responses: [
          'Career changes can be both exciting and scary - it\'s normal to feel both! What draws you to a new path?',
          'Exploring new careers shows courage and self-awareness. You\'re capable of amazing things. What interests you about this change?',
          'Career transitions are about growth, and you\'re ready for this. Let\'s explore your options together. What new field intrigues you?'
        ]
      },
      {
        tag: 'motivation',
        patterns: ['feeling discouraged', 'job search is hard', 'need motivation', 'losing hope'],
        responses: [
          'I see how hard you\'re working, and I want you to know that persistence pays off. Every step counts, even small ones. What\'s one thing you\'ve accomplished recently?',
          'Job searching can test our resilience, but you\'re stronger than you know. Remember why you started this journey. What keeps you going?',
          'It\'s okay to feel discouraged sometimes - that doesn\'t mean you\'re failing. You\'re still moving forward. What small win can we celebrate today?'
        ]
      },
      {
        tag: 'skill_development',
        patterns: ['learn new skills', 'skill development', 'what skills do I need', 'training'],
        responses: [
          'Learning new skills is an investment in yourself - that\'s something to be proud of! What area interests you most?',
          'You have the ability to grow and adapt - that\'s a superpower! What skills would help you reach your goals?',
          'Continuous learning keeps us engaged and valuable. You\'re already taking a positive step. What would you love to learn?'
        ]
      },
      {
        tag: 'gratitude',
        patterns: ['thank you', 'thanks', 'appreciate', 'grateful'],
        responses: [
          'You\'re so welcome! It\'s been meaningful to connect with you. Remember, you have inner strength and capabilities.',
          'I\'m grateful for our conversation too. You\'re taking important steps for your future. Keep believing in yourself.',
          'It\'s my pleasure to support you. You deserve kindness and encouragement. What\'s one positive thing about yourself today?'
        ]
      },
      {
        tag: 'farewell',
        patterns: ['bye', 'goodbye', 'see you', 'talk later', 'thanks for help'],
        responses: [
          'Take care of yourself - you matter. Remember that challenges don\'t define your worth. I\'m here whenever you need support.',
          'Goodbye for now. You\'re capable and worthy of great things. Reach out anytime you need encouragement.',
          'Until next time, be gentle with yourself. You\'re on a meaningful journey. I believe in you.'
        ]
      }
    ]
  }
};

async function getChatbotResponse(req, res) {
  const { message, type = 'career_advice' } = req.body;
  const chatbot = chatbots[type];

  if (!chatbot) {
    return res.status(400).json({ error: 'Chatbot type not found' });
  }

  // Simple intent matching (can be improved with ML like in the notebook)
  const userMessage = message.toLowerCase();
  let bestMatch = null;
  let maxScore = 0;

  for (const intent of chatbot.intents) {
    for (const pattern of intent.patterns) {
      const score = calculateSimilarity(userMessage, pattern.toLowerCase());
      if (score > maxScore) {
        maxScore = score;
        bestMatch = intent;
      }
    }
  }

  // Check Q&A data for matches
  let qaMatch = null;
  let qaMaxScore = 0;
  for (const qa of qaData) {
    const score = calculateSimilarity(userMessage, qa.question.toLowerCase());
    if (score > qaMaxScore) {
      qaMaxScore = score;
      qaMatch = qa;
    }
  }

  if (qaMatch && qaMaxScore > 0.5) { // higher threshold for Q&A match
    res.json({ response: qaMatch.answer, intent: 'qa_match' });
  } else if (bestMatch && maxScore > 0.3) { // Threshold for match
    const response = bestMatch.responses[Math.floor(Math.random() * bestMatch.responses.length)];
    res.json({ response, intent: bestMatch.tag });
  } else {
    res.json({ response: 'I\'m here to help with career advice. Can you tell me more about what you\'re looking for?', intent: 'unknown' });
  }
}

// Simple string similarity function (Levenshtein distance approximation)
function calculateSimilarity(str1, str2) {
  const longer = str1.length > str2.length ? str1 : str2;
  const shorter = str1.length > str2.length ? str2 : str1;

  if (longer.length === 0) return 1.0;

  const distance = levenshteinDistance(longer, shorter);
  return (longer.length - distance) / longer.length;
}

function levenshteinDistance(str1, str2) {
  const matrix = [];

  for (let i = 0; i <= str2.length; i++) {
    matrix[i] = [i];
  }

  for (let j = 0; j <= str1.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= str2.length; i++) {
    for (let j = 1; j <= str1.length; j++) {
      if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }

  return matrix[str2.length][str1.length];
}

module.exports = { getChatbotResponse };