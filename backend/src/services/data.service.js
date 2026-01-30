// Same recommendation algorithm used on frontend, running on the server.
// careers is an array of rows loaded from CSV (object per row)

const fs = require('fs');
const path = require('path');

async function loadCSV(filePath, separator = ',') {
  const text = fs.readFileSync(filePath, 'utf8');
  const lines = text.split('\n').filter(line => line.trim());
  if (lines.length === 0) return [];
  
  const headers = lines[0].split(separator).map(h => h.trim());
  const data = [];
  
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(separator).map(c => c.trim());
    if (cols.length === headers.length) {
      const obj = {};
      headers.forEach((h, idx) => {
        obj[h] = cols[idx];
      });
      data.push(obj);
    }
  }
  return data;
}

async function recommendCareers({ aptitudeScores = {}, selectedInterests = [] }, careers = []) {
  const interestSet = new Set(selectedInterests.map((i) => String(i).toLowerCase().trim()));

  const normalizedAptitude = {};
  Object.keys(aptitudeScores).forEach((k) => {
    normalizedAptitude[String(k).toLowerCase().trim()] = Number(aptitudeScores[k]) || 0;
  });
  const maxApt = Math.max(...Object.values(normalizedAptitude), 1);

  const scored = (careers || []).map((row) => {
    const careerName = row.career || row.title || row.name || '';
    const requiredSkills = (row.required_skills || row.skills || '')
      .toString()
      .split(',')
      .map((s) => s.toLowerCase().trim())
      .filter(Boolean);
    const tags = (row.interest_tags || row.tags || '')
      .toString()
      .split(',')
      .map((s) => s.toLowerCase().trim())
      .filter(Boolean);

    let skillScore = 0;
    if (requiredSkills.length) {
      requiredSkills.forEach((skill) => {
        if (normalizedAptitude[skill]) skillScore += normalizedAptitude[skill];
      });
      skillScore = skillScore / (requiredSkills.length * maxApt);
      skillScore = Math.min(1, skillScore);
    }

    let interestScore = 0;
    if (tags.length) {
      const matched = tags.filter((t) => interestSet.has(t) || Array.from(interestSet).includes(t));
      interestScore = matched.length / tags.length;
    }

    const finalScore = Math.round(((skillScore * 0.6 + interestScore * 0.4) * 100) * 100) / 100;

    return {
      career: careerName,
      description: row.description || '',
      skillScore,
      interestScore,
      score: finalScore,
      raw: row
    };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored;
}

module.exports = { loadCSV, recommendCareers };