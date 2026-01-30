// Simple CSV loader (no external dependency).
// Place CSVs under public/ml/data/<name>.csv so they are available at /ml/data/<name>.csv

function fetchText(path) {
  return fetch(path).then((res) => {
    if (!res.ok) throw new Error(`Unable to fetch ${path}: ${res.status}`);
    return res.text();
  });
}

// Basic CSV parser that handles quoted fields and commas inside quotes.
// Note: it's a lightweight parser for typical CSVs. For very complex CSVs use papaparse.
function parseCSV(text) {
  const rows = [];
  let cur = '';
  let inQuotes = false;
  const row = [];
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (ch === '"' ) {
      // if double quote and next is a quote, treat as escaped quote
      if (inQuotes && next === '"') {
        cur += '"';
        i++; // skip escaped quote
        continue;
      }
      inQuotes = !inQuotes;
      continue;
    }

    if (ch === ',' && !inQuotes) {
      row.push(cur);
      cur = '';
      continue;
    }

    if ((ch === '\n' || ch === '\r') && !inQuotes) {
      // handle CRLF and LF
      if (cur !== '' || row.length) {
        row.push(cur);
        rows.push(row.slice());
        row.length = 0;
        cur = '';
      }
      // skip possible \n after \r
      if (ch === '\r' && next === '\n') i++;
      continue;
    }

    cur += ch;
  }

  // leftover
  if (cur !== '' || row.length) {
    row.push(cur);
    rows.push(row);
  }
  if (rows.length === 0) return [];

  // Convert to array of objects using header row
  const headers = rows[0].map(h => h.trim());
  const data = [];
  for (let r = 1; r < rows.length; r++) {
    const obj = {};
    const cols = rows[r];
    // skip empty lines
    if (cols.length === 1 && headers.length === 1 && cols[0].trim() === '') continue;
    for (let c = 0; c < headers.length; c++) {
      obj[headers[c]] = (cols[c] !== undefined) ? cols[c].trim() : '';
    }
    data.push(obj);
  }
  return data;
}

export async function loadCSV(path) {
  const txt = await fetchText(path);
  return parseCSV(txt);
}

export const loadAptitude = () => loadCSV('/ml/data/aptitude.csv');
export const loadCareers = () => loadCSV('/ml/data/careers.csv');
export const loadInterests = () => loadCSV('/ml/data/interests.csv');

// API calls
const API_BASE = '/api'; // Assume proxy or same origin

export async function getQuestions(num = 10, categories = 'aptitude,logical') {
  const res = await fetch(`${API_BASE}/assessment/questions?num=${num}&categories=${categories}`);
  if (!res.ok) throw new Error('Failed to fetch questions');
  return res.json();
}

export async function evaluateAssessment(userId, answers, questions) {
  const res = await fetch(`${API_BASE}/assessment/evaluate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, answers, questions })
  });
  if (!res.ok) throw new Error('Failed to evaluate');
  return res.json();
}