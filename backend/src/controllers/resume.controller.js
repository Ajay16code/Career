// TF-IDF Resume Matcher - Advanced Implementation
const PDFDocument = require('pdfkit');
const translate = require('@vitalets/google-translate-api');
const calculateTFIDF = (documents) => {
  const docCount = documents.length;
  const termDocs = {};
  const termFreqs = [];

  documents.forEach((doc, idx) => {
    termFreqs[idx] = {};
    const terms = doc.toLowerCase().match(/\b\w+\b/g) || [];
    terms.forEach(term => {
      if (!termDocs[term]) termDocs[term] = 0;
      termDocs[term]++;
      termFreqs[idx][term] = (termFreqs[idx][term] || 0) + 1;
    });
  });

  const vectors = [];
  const allTerms = Object.keys(termDocs);

  documents.forEach((doc, idx) => {
    const vector = {};
    const terms = doc.toLowerCase().match(/\b\w+\b/g) || [];
    const docLength = terms.length;

    allTerms.forEach(term => {
      const tf = termFreqs[idx][term] ? (termFreqs[idx][term] / docLength) : 0;
      const idf = Math.log(docCount / termDocs[term]);
      vector[term] = tf * idf;
    });
    vectors.push(vector);
  });

  return { vectors, allTerms };
};

const cosineSimilarity = (vec1, vec2, allTerms) => {
  let dotProduct = 0;
  let norm1 = 0;
  let norm2 = 0;

  allTerms.forEach(term => {
    const v1 = vec1[term] || 0;
    const v2 = vec2[term] || 0;
    dotProduct += v1 * v2;
    norm1 += v1 * v1;
    norm2 += v2 * v2;
  });

  norm1 = Math.sqrt(norm1);
  norm2 = Math.sqrt(norm2);

  if (norm1 === 0 || norm2 === 0) return 0;
  return dotProduct / (norm1 * norm2);
};

// Extract keywords from text
const extractKeywords = (text, limit = 20) => {
  const stopWords = new Set([
    'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
    'of', 'with', 'by', 'from', 'is', 'be', 'are', 'was', 'were', 'have',
    'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should',
    'may', 'might', 'can', 'about', 'as', 'if', 'your', 'you', 'we', 'me',
    'my', 'our', 'their', 'it', 'that', 'this', 'these', 'those', 'experience',
    'years', 'year', 'job', 'work', 'worked', 'working', 'role', 'position'
  ]);

  const words = text.toLowerCase().match(/\b\w+\b/g) || [];
  const freq = {};

  words.forEach(word => {
    if (word.length > 3 && !stopWords.has(word)) {
      freq[word] = (freq[word] || 0) + 1;
    }
  });

  return Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([word]) => word);
};

// Call Groq API for AI analysis
const callGroqAPI = async (prompt) => {
  const groqApiKey = process.env.GROQ_API_KEY;
  if (!groqApiKey) {
    throw new Error('GROQ_API_KEY not configured');
  }

  const url = 'https://api.groq.com/openai/v1/chat/completions';

  const requestBody = {
    model: 'llama-3.3-70b-versatile',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.7,
    max_tokens: 1500
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${groqApiKey}`
    },
    body: JSON.stringify(requestBody)
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Groq API error: ${response.status} - ${errorText}`);
  }

  const json = await response.json();
  return json?.choices?.[0]?.message?.content || '';
};

// Main function: Analyze resume match against job description
const analyzeResumeMatch = async (req, res, next) => {
  try {
    const jobDescription = req.body?.job_description || '';
    const resumeTexts = req.body?.resume_texts || [];
    const targetLanguage = req.body?.language || 'en'; // Default to English

    console.log('Resume analyzer: Job description length:', jobDescription.length);
    console.log('Resume analyzer: Number of resumes:', resumeTexts.length);
    console.log('Resume analyzer: Target language:', targetLanguage);

    // Validation
    if (!jobDescription || jobDescription.trim().length < 10) {
      return res.status(400).json({
        error: 'Please provide a job description (at least 10 characters).'
      });
    }

    if (!Array.isArray(resumeTexts) || resumeTexts.length === 0) {
      return res.status(400).json({
        error: 'No resumes provided.'
      });
    }

    const validResumes = resumeTexts.filter(r => r && r.text && r.name);
    if (validResumes.length === 0) {
      return res.status(400).json({
        error: 'Resume data is invalid.'
      });
    }

    // Translate texts to English if needed
    let translatedJobDescription = jobDescription;
    let translatedResumes = validResumes;

    if (targetLanguage !== 'en') {
      try {
        console.log('Translating job description to English...');
        const jobTranslation = await translate(jobDescription, { to: 'en' });
        translatedJobDescription = jobTranslation.text;

        console.log('Translating resumes to English...');
        translatedResumes = await Promise.all(validResumes.map(async (resume) => {
          const resumeTranslation = await translate(resume.text, { to: 'en' });
          return { ...resume, text: resumeTranslation.text };
        }));
      } catch (translateErr) {
        console.warn('Translation failed, proceeding with original texts:', translateErr.message);
        // Continue with original texts if translation fails
      }
    }

    // Use first resume for detailed analysis
    const primaryResume = translatedResumes[0];

    // Step 1: TF-IDF Similarity Matching
    console.log('Step 1: Calculating TF-IDF similarity...');
    const documents = [translatedJobDescription, ...translatedResumes.map(r => r.text)];
    const { vectors, allTerms } = calculateTFIDF(documents);
    const jobVector = vectors[0];
    const resumeVectors = vectors.slice(1);

    const similarities = resumeVectors.map((vec, idx) => ({
      name: translatedResumes[idx].name,
      match_score: cosineSimilarity(jobVector, vec, allTerms)
    }));

    similarities.sort((a, b) => b.match_score - a.match_score);
    const topMatches = similarities.slice(0, 5);

    // Step 2: Extract Keywords
    console.log('Step 2: Extracting keywords...');
    const jobKeywords = new Set(extractKeywords(translatedJobDescription, 25));
    const resumeKeywords = new Set(extractKeywords(primaryResume.text, 25));

    const matchedSkills = Array.from(jobKeywords).filter(kw => resumeKeywords.has(kw));
    const missingSkills = Array.from(jobKeywords).filter(kw => !resumeKeywords.has(kw));

    // Step 3: Call Groq AI for detailed analysis
    console.log('Step 3: Getting AI analysis from Groq...');
    
    const analysisPrompt = `You are an expert career advisor analyzing a resume against a job description.

JOB DESCRIPTION:
${translatedJobDescription.substring(0, 2000)}

RESUME:
${primaryResume.text.substring(0, 2000)}

MATCHED SKILLS (Present in both):
${matchedSkills.join(', ') || 'None'}

MISSING SKILLS (In job, not in resume):
${missingSkills.join(', ') || 'None'}

Provide a JSON response with these exact fields (NO markdown, NO code blocks, just plain JSON):
{
  "accuracy_score": <0-100>,
  "accuracy_message": "<one sentence about the match>",
  "skill_gap": "<2-3 sentences explaining key skill gaps>",
  "ai_recommendations": "<bullet points with 3-4 specific improvements to make the resume more competitive>",
  "summary": "<brief 2-3 sentence professional summary>"
}`;

    const aiResponse = await callGroqAPI(analysisPrompt);
    console.log('AI Response received, parsing...');

    // Parse AI response - handle potential JSON extraction
    let aiData = {};
    try {
      // Try to extract JSON if it contains markdown code blocks
      let jsonStr = aiResponse;
      const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        jsonStr = jsonMatch[0];
      }
      aiData = JSON.parse(jsonStr);
    } catch (parseErr) {
      console.error('Failed to parse AI response:', parseErr);
      console.error('AI Response was:', aiResponse);
      // Fallback response
      aiData = {
        accuracy_score: Math.round(matchedSkills.length / jobKeywords.size * 100) || 50,
        accuracy_message: 'Resume has relevant skills for the role.',
        skill_gap: `Missing ${missingSkills.slice(0, 3).join(', ')}`,
        ai_recommendations: 'Consider adding technical skills and expanding experience descriptions.'
      };
    }

    // Ensure accuracy_score is valid
    if (!aiData.accuracy_score || isNaN(aiData.accuracy_score)) {
      aiData.accuracy_score = Math.round(matchedSkills.length / jobKeywords.size * 100) || 50;
    }
    aiData.accuracy_score = Math.min(100, Math.max(0, aiData.accuracy_score));

    // Step 4: Compile final response
    console.log('Step 4: Compiling final response...');

    const response_data = {
      accuracy_score: aiData.accuracy_score,
      accuracy_message: aiData.accuracy_message || 'Match analysis complete.',
      top_resumes: topMatches,
      matched_skills: matchedSkills.slice(0, 10),
      keywords_to_add: missingSkills.slice(0, 8),
      skill_gap: aiData.skill_gap || `Missing skills: ${missingSkills.slice(0, 3).join(', ')}`,
      ai_recommendations: aiData.ai_recommendations || 'Review the job description and ensure all required skills are highlighted in your resume.',
      summary: aiData.summary || 'Your resume shows good alignment with the job requirements. Consider the recommendations above to strengthen your candidacy.'
    };

    return res.json(response_data);

  } catch (err) {
    console.error('Resume analysis error:', err.message);
    return res.status(500).json({
      error: 'Analysis failed',
      details: err.message
    });
  }
};

const matchResumes = async (req, res, next) => {
  try {
    const jobDescription = req.body?.job_description || '';
    const resumeTexts = req.body?.resume_texts || [];

    console.log('Job description length:', jobDescription.length);
    console.log('Resume texts count:', resumeTexts.length);

    if(!jobDescription || jobDescription.trim().length < 10){
      return res.status(400).json({ error: 'Please provide a job description (at least 10 characters).' });
    }

    if(!resumeTexts || !Array.isArray(resumeTexts) || resumeTexts.length === 0){
      return res.status(400).json({ error: 'No resumes provided.' });
    }

    // Validate resume structure
    const validResumes = resumeTexts.filter(r => r && r.text && r.name);
    if(validResumes.length === 0){
      return res.status(400).json({ error: 'Resume data is invalid.' });
    }

    console.log(`Matching ${validResumes.length} resumes against job description...`);

    // Prepare documents for TF-IDF
    const documents = [jobDescription, ...validResumes.map(r => r.text)];
    const resumeNames = validResumes.map(r => r.name);

    console.log('Documents prepared:', documents.length);

    const { vectors, allTerms } = calculateTFIDF(documents);
    const jobVector = vectors[0];
    const resumeVectors = vectors.slice(1);

    console.log('TF-IDF calculated, vectors:', resumeVectors.length);

    // Calculate similarities
    const similarities = resumeVectors.map((vec, idx) => ({
      name: resumeNames[idx],
      score: cosineSimilarity(jobVector, vec, allTerms)
    }));

    // Sort by score descending
    similarities.sort((a, b) => b.score - a.score);

    // Get top 5
    const topMatches = similarities.slice(0, 5);

    console.log('Matching completed, top matches:', topMatches.length);
    return res.json({
      message: 'Top matching resumes:',
      top_resumes: topMatches.map(m => m.name),
      similarity_scores: topMatches.map(m => Math.round(m.score * 100) / 100)
    });

  } catch (err){
    console.error('Resume matching error:', err);
    return res.status(500).json({ error: 'Server error', details: err.message });
  }
};

const analyzeResume = async (req, res, next) => {
  try {
    const groqApiKey = process.env.GROQ_API_KEY;
    if(!groqApiKey) {
      console.error('GROQ_API_KEY is not set');
      return res.status(500).json({ error: 'GROQ_API_KEY not configured on server' });
    }

    const text = req.body?.text || req.body?.resume || '';

    if(!text || text.trim().length < 20){
      return res.status(400).json({ error: 'Please provide resume text (at least 20 characters).' });
    }

    console.log('Analyzing resume with Groq API, length:', text.length);

    const prompt = `You are an expert career advisor. Analyze the following resume and provide a brief analysis with: 
1) A 2-3 sentence summary
2) Top 5 skills
3) 5 suggested job titles
4) 3 improvement suggestions
5) Overall score (0-100)

Resume:
${text.substring(0, 1500)}`;

    const url = `https://api.groq.com/openai/v1/chat/completions`;

    const requestBody = {
      model: "mixtral-8x7b-32768",
      messages: [
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 1024
    };

    console.log('Calling Groq API...');

    const response = await fetch(url, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${groqApiKey}`
      },
      body: JSON.stringify(requestBody)
    });

    console.log('Groq API response status:', response.status);
    
    const responseText = await response.text();
    
    if (!response.ok) {
      console.error('Groq API error - Status:', response.status);
      console.error('Groq API error - Response:', responseText.substring(0, 1000));
      return res.status(500).json({ 
        error: `Groq API returned ${response.status}`, 
        details: responseText 
      });
    }

    let json;
    try {
      json = JSON.parse(responseText);
    } catch(parseErr){
      console.error('JSON parse error:', parseErr);
      return res.status(500).json({ error: 'Failed to parse API response', details: responseText });
    }
    
    console.log('Response parsed successfully');
    
    // Extract text from Groq response
    const generated = json?.choices?.[0]?.message?.content;
    
    if(!generated){
      console.error('No text found in response. Full response:', JSON.stringify(json));
      return res.status(500).json({ 
        error: 'No analysis generated from API', 
        details: JSON.stringify(json) 
      });
    }

    console.log('Analysis generated successfully, length:', generated.length);
    return res.json({ analysis: generated });
    
  } catch (err){
    console.error('Error in analyzeResume:', err.message);
    return res.status(500).json({ error: 'Server error', details: err.message });
  }
};

const extractPDF = async (req, res, next) => {
  try {
    if(!req.file){
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const pdfBuffer = req.file.buffer;
    
    // Simple text extraction: try pdfParse or send as base64
    try {
      const pdfParse = require('pdf-parse');
      const data = await pdfParse(pdfBuffer);
      const text = data.text;
      return res.json({ text });
    } catch(err){
      console.log('PDF-parse not available, returning base64');
      // Fallback: return base64 for frontend to handle
      const base64 = pdfBuffer.toString('base64');
      return res.json({ text: base64, format: 'base64' });
    }
  } catch(err){
    console.error('PDF extraction error:', err);
    next(err);
  }
};

// Export analysis results to CSV
const exportAnalysisToCSV = async (req, res, next) => {
  try {
    const analysisData = req.body?.analysis_data;

    if (!analysisData) {
      return res.status(400).json({
        error: 'No analysis data provided for export.'
      });
    }

    // Create CSV content
    let csvContent = 'Category,Value\n';
    
    // Add basic metrics
    csvContent += `Accuracy Score,${analysisData.accuracy_score}%\n`;
    csvContent += `Accuracy Message,"${analysisData.accuracy_message}"\n`;
    csvContent += `Summary,"${analysisData.summary}"\n`;
    csvContent += `Skill Gap,"${analysisData.skill_gap}"\n`;
    csvContent += `AI Recommendations,"${analysisData.ai_recommendations}"\n`;
    
    // Add matched skills
    if (analysisData.matched_skills && analysisData.matched_skills.length > 0) {
      csvContent += '\nMatched Skills\n';
      analysisData.matched_skills.forEach(skill => {
        csvContent += `"${skill}",\n`;
      });
    }
    
    // Add keywords to add
    if (analysisData.keywords_to_add && analysisData.keywords_to_add.length > 0) {
      csvContent += '\nKeywords to Add\n';
      analysisData.keywords_to_add.forEach(keyword => {
        csvContent += `"${keyword}",\n`;
      });
    }
    
    // Add top resumes
    if (analysisData.top_resumes && analysisData.top_resumes.length > 0) {
      csvContent += '\nTop Resumes\n';
      csvContent += 'Resume Name,Match Score\n';
      analysisData.top_resumes.forEach(resume => {
        csvContent += `"${resume.name}",${(resume.match_score * 100).toFixed(1)}%\n`;
      });
    }

    // Set headers for CSV download
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="resume_analysis.csv"');
    
    return res.send(csvContent);

  } catch (err) {
    console.error('Export error:', err.message);
    return res.status(500).json({
      error: 'Export failed',
      details: err.message
    });
  }
};

// Export analysis results to PDF
const exportAnalysisToPDF = async (req, res, next) => {
  try {
    const analysisData = req.body?.analysis_data;

    if (!analysisData) {
      return res.status(400).json({
        error: 'No analysis data provided for export.'
      });
    }

    // Create PDF document
    const doc = new PDFDocument();
    const buffers = [];
    
    doc.on('data', buffers.push.bind(buffers));
    doc.on('end', () => {
      const pdfData = Buffer.concat(buffers);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'attachment; filename="resume_analysis.pdf"');
      res.send(pdfData);
    });

    // Add content to PDF
    doc.fontSize(20).text('Resume Analysis Report', { align: 'center' });
    doc.moveDown();
    
    // Accuracy Score
    doc.fontSize(16).text('Overall Match Score', { underline: true });
    doc.fontSize(14).text(`${analysisData.accuracy_score}% - ${analysisData.accuracy_message}`);
    doc.moveDown();
    
    // Summary
    if (analysisData.summary) {
      doc.fontSize(16).text('Summary', { underline: true });
      doc.fontSize(12).text(analysisData.summary);
      doc.moveDown();
    }
    
    // Skill Gap
    if (analysisData.skill_gap) {
      doc.fontSize(16).text('Skills Gap Analysis', { underline: true });
      doc.fontSize(12).text(analysisData.skill_gap);
      doc.moveDown();
    }
    
    // AI Recommendations
    if (analysisData.ai_recommendations) {
      doc.fontSize(16).text('AI Recommendations', { underline: true });
      doc.fontSize(12).text(analysisData.ai_recommendations);
      doc.moveDown();
    }
    
    // Matched Skills
    if (analysisData.matched_skills && analysisData.matched_skills.length > 0) {
      doc.fontSize(16).text('Matched Skills', { underline: true });
      analysisData.matched_skills.forEach(skill => {
        doc.fontSize(12).text(`• ${skill}`);
      });
      doc.moveDown();
    }
    
    // Keywords to Add
    if (analysisData.keywords_to_add && analysisData.keywords_to_add.length > 0) {
      doc.fontSize(16).text('Keywords to Add', { underline: true });
      analysisData.keywords_to_add.forEach(keyword => {
        doc.fontSize(12).text(`• ${keyword}`);
      });
      doc.moveDown();
    }
    
    // Top Resumes
    if (analysisData.top_resumes && analysisData.top_resumes.length > 0) {
      doc.fontSize(16).text('Resume Rankings', { underline: true });
      analysisData.top_resumes.forEach((resume, idx) => {
        doc.fontSize(12).text(`${idx + 1}. ${resume.name} - ${(resume.match_score * 100).toFixed(1)}% match`);
      });
      doc.moveDown();
    }
    
    // Footer
    doc.fontSize(10).text(`Generated on ${new Date().toLocaleDateString()}`, { align: 'center' });
    
    doc.end();

  } catch (err) {
    console.error('PDF Export error:', err.message);
    return res.status(500).json({
      error: 'PDF Export failed',
      details: err.message
    });
  }
};

// Generate interview preparation questions
const generateInterviewQuestions = async (req, res, next) => {
  try {
    const jobDescription = req.body?.job_description || '';
    const resumeText = req.body?.resume_text || '';

    // Validation
    if (!jobDescription || jobDescription.trim().length < 10) {
      return res.status(400).json({
        error: 'Please provide a job description (at least 10 characters).'
      });
    }

    if (!resumeText || resumeText.trim().length < 10) {
      return res.status(400).json({
        error: 'Please provide resume text (at least 10 characters).'
      });
    }

    console.log('Generating interview questions...');

    const interviewPrompt = `You are an expert interviewer preparing questions for a job candidate.

JOB DESCRIPTION:
${jobDescription.substring(0, 1500)}

CANDIDATE'S RESUME:
${resumeText.substring(0, 1500)}

Generate 10 thoughtful interview questions that would be asked in an interview for this position. Focus on:
- Technical skills mentioned in the job description
- Experience and projects from the resume
- Behavioral questions related to the role
- Problem-solving and critical thinking

Provide the response as a JSON array of objects, each with:
- "question": the interview question
- "category": "technical" or "behavioral" or "experience"
- "difficulty": "easy" or "medium" or "hard"

Example format:
[
  {
    "question": "Can you describe a challenging project you worked on and how you overcame obstacles?",
    "category": "experience",
    "difficulty": "medium"
  }
]`;

    const aiResponse = await callGroqAPI(interviewPrompt);
    console.log('Interview questions generated, parsing...');

    let questions = [];
    try {
      const jsonMatch = aiResponse.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        questions = JSON.parse(jsonMatch[0]);
      } else {
        questions = JSON.parse(aiResponse);
      }
    } catch (parseErr) {
      console.error('Failed to parse interview questions:', parseErr);
      // Fallback questions
      questions = [
        {
          question: "Can you walk me through your experience with the key technologies mentioned in the job description?",
          category: "technical",
          difficulty: "medium"
        },
        {
          question: "Tell me about a challenging project you've worked on and what you learned from it.",
          category: "experience",
          difficulty: "medium"
        }
      ];
    }

    return res.json({
      questions: questions,
      total_questions: questions.length
    });

  } catch (err) {
    console.error('Interview questions error:', err.message);
    return res.status(500).json({
      error: 'Failed to generate interview questions',
      details: err.message
    });
  }
};

module.exports = { 
  analyzeResume, 
  extractPDF, 
  matchResumes,
  analyzeResumeMatch,
  exportAnalysisToCSV,
  exportAnalysisToPDF,
  generateInterviewQuestions
};
