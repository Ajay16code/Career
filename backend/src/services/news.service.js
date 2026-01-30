/**
 * News service - uses global fetch if available (Node 18+).
 * Falls back to node-fetch (v2) if global fetch is not present.
 *
 * If you prefer the node-fetch fallback, install it in backend:
 *   npm install node-fetch@2
 *
 * Notes:
 * - Do NOT put your NEWSAPI_KEY in the frontend .env in production.
 * - Put NEWSAPI_KEY in backend/.env and restart the backend.
 */

const NEWSAPI_KEY = process.env.NEWSAPI_KEY || '';

let fetchFn;
if (typeof fetch === 'function') {
  // Node 18+ provides global fetch
  fetchFn = fetch;
} else {
  // Try to require node-fetch (v2)
  try {
    // node-fetch v2 uses module.exports = fetch, so require returns the function
    // install with: npm install node-fetch@2
    fetchFn = require('node-fetch');
  } catch (err) {
    // friendly error if no fetch implementation available
    throw new Error(
      "No fetch implementation found. Either run this server on Node 18+ (global fetch available) " +
      "or install node-fetch v2 in the backend: `npm install node-fetch@2`"
    );
  }
}

function buildUrl(cat) {
  if (cat === 'tech') {
    const params = new URLSearchParams({
      category: 'technology',
      language: 'en',
      pageSize: '12',
      apiKey: NEWSAPI_KEY
    });
    return `https://newsapi.org/v2/top-headlines?${params.toString()}`;
  }

  if (cat === 'ai') {
    const q = '("artificial intelligence" OR "AI" OR "machine learning")';
    const params = new URLSearchParams({
      q,
      language: 'en',
      pageSize: '12',
      sortBy: 'publishedAt',
      apiKey: NEWSAPI_KEY
    });
    return `https://newsapi.org/v2/everything?${params.toString()}`;
  }

  // careers
  const q = '(career OR careers OR jobs OR hiring OR "career advice")';
  const params = new URLSearchParams({
    q,
    language: 'en',
    pageSize: '12',
    sortBy: 'publishedAt',
    apiKey: NEWSAPI_KEY
  });
  return `https://newsapi.org/v2/everything?${params.toString()}`;
}

async function fetchNews(cat = 'tech') {
  if (!NEWSAPI_KEY) throw new Error('No NEWSAPI_KEY configured on server. Set it in backend/.env');

  const url = buildUrl(cat);

  // use the chosen fetch function
  const resp = await fetchFn(url, { timeout: 10000 });
  if (!resp.ok) {
    const t = await resp.text();
    throw new Error(`NewsAPI responded ${resp.status}: ${t}`);
  }
  const json = await resp.json();
  const articles = (json.articles || []).map((a) => ({
    title: a.title,
    description: a.description,
    url: a.url,
    image: a.urlToImage,
    source: { name: a.source?.name || 'News' },
    date: a.publishedAt
  }));
  return articles;
}

module.exports = { fetchNews };