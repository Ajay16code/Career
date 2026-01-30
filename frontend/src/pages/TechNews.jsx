import React, { useEffect, useState } from 'react';
import descriptionService from '../services/description.service';
import '../styles/pages.css';

export default function TechNews() {
  const [articles, setArticles] = useState([]);
  const [category, setCategory] = useState('tech');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [aiDescription, setAiDescription] = useState('Loading...');

  // Prefer a server proxy if available. If not, use direct NewsAPI with VITE_NEWSAPI_KEY.
  const API_BASE = import.meta.env.VITE_API_BASE || ''; // e.g. http://localhost:5000
  const NEWSAPI_KEY = import.meta.env.VITE_NEWSAPI_KEY || ''; // set this in frontend/.env only for dev

  useEffect(() => {
    // Fetch AI description (independent)
    let mounted = true;
    const fetchDescription = async () => {
      try {
        const desc = await descriptionService.getFeatureDescription('tech_news');
        if (!mounted) return;
        setAiDescription(desc || 'Tech News: Stay updated with the latest technology trends and career opportunities.');
      } catch (err) {
        if (!mounted) return;
        setAiDescription('Tech News: Stay updated with the latest technology trends and career opportunities.');
      }
    };
    fetchDescription();
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    let controller = new AbortController();
    setError('');
    setArticles([]);
    setLoading(true);

    const fetchNews = async () => {
      // Build endpoint name for proxy
      const endpoint = category === 'tech' ? 'tech' : category === 'ai' ? 'ai' : 'careers';

      // Local probe URL (dev convenience)
      const probeUrl = 'http://localhost:5000/api/news/tech';

      try {
        // 1) If API_BASE configured, use the proxy configured via VITE_API_BASE
        if (API_BASE) {
          const resp = await fetch(`${API_BASE}/api/news/${endpoint}`, { signal: controller.signal });
          if (!resp.ok) throw new Error(`Server news proxy returned ${resp.status}`);
          const json = await resp.json();
          setArticles(mapArticles(json.articles || json));
          setError(''); // clear previous errors on success
          setLoading(false);
          return;
        }

        // 2) If no API_BASE, try probing a local backend proxy at localhost:5000 (dev convenience).
        try {
          const probe = await fetch(probeUrl, { signal: controller.signal });
          if (probe.ok) {
            const json = await probe.json();
            setArticles(mapArticles(json.articles || json));
            setError('');
            setLoading(false);
            return;
          }
        } catch (probeErr) {
          // probe failed — continue to fallback
          // console.debug('Local proxy probe failed:', probeErr.message);
        }

        // 3) Fallback: call NewsAPI directly from frontend if VITE_NEWSAPI_KEY is set (not recommended in production)
        if (!NEWSAPI_KEY) {
          throw new Error('No NEWS API key found. Set VITE_NEWSAPI_KEY in your frontend .env or configure VITE_API_BASE to a proxy.');
        }

        const url = buildNewsApiUrl(category, NEWSAPI_KEY);
        const resp = await fetch(url, { signal: controller.signal });
        if (!resp.ok) {
          const text = await resp.text();
          throw new Error(`NewsAPI request failed: ${resp.status} ${text}`);
        }
        const json = await resp.json();
        if (json.status && json.status.toLowerCase() === 'error') {
          throw new Error(json.message || 'NewsAPI returned error');
        }
        setArticles(mapArticles(json.articles || []));
        setError('');
      } catch (err) {
        if (err.name === 'AbortError') return;
        console.error('Fetch news failed:', err);
        setError(err.message || 'Unable to fetch news');
        setArticles([]);
      } finally {
        setLoading(false);
      }
    };

    fetchNews();

    return () => {
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category]);

  function buildNewsApiUrl(cat, key) {
    if (cat === 'tech') {
      const params = new URLSearchParams({
        category: 'technology',
        language: 'en',
        pageSize: '12',
        apiKey: key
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
        apiKey: key
      });
      return `https://newsapi.org/v2/everything?${params.toString()}`;
    }

    const q = '(career OR careers OR jobs OR hiring OR "career advice")';
    const params = new URLSearchParams({
      q,
      language: 'en',
      pageSize: '12',
      sortBy: 'publishedAt',
      apiKey: key
    });
    return `https://newsapi.org/v2/everything?${params.toString()}`;
  }

  function mapArticles(items) {
    return (items || []).map((a) => ({
      title: a.title || a.headline || '',
      description: a.description || a.summary || '',
      url: a.url || a.link || '#',
      image: a.urlToImage || a.image || '', // may be empty
      source: { name: a.source?.name || a.source || 'Tech News' },
      date: a.publishedAt || a.date || a.published || new Date().toISOString()
    }));
  }

  // Small helper to render an article image or a placeholder when missing
  function ArticleImage({ src, title }) {
    const placeholderStyle = {
      width: '100%',
      height: '200px',
      background: 'linear-gradient(180deg,#f4f6fb,#eef3fb)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: '#8b94a7',
      fontSize: '42px'
    };

    if (src) {
      return (
        <div style={{ width: '100%', height: '200px', overflow: 'hidden', background: '#f0f0f0' }}>
          <img
            src={src}
            alt={title}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            onError={(e) => { e.target.style.display = 'none'; }}
          />
        </div>
      );
    }

    // placeholder (SVG/article icon)
    return (
      <div style={placeholderStyle} aria-hidden>
        📰
      </div>
    );
  }

  return (
    <main className="auth-container">
      <div style={{ padding: '40px 20px', maxWidth: '1200px', margin: '0 auto' }}>
        <h1>Tech News & Trends</h1>
        <p>{aiDescription}</p>

        <div style={{ textAlign: 'center', margin: '30px 0' }}>
          <div style={{ marginBottom: 10 }}>
            {[
              { key: 'tech', label: '💻 Tech News' },
             
            ].map(btn => (
              <button
                key={btn.key}
                onClick={() => setCategory(btn.key)}
                style={{
                  padding: '10px 20px',
                  borderRadius: '25px',
                  border: 'none',
                  fontSize: '14px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  background: category === btn.key ? '#667eea' : '#e6e6e6',
                  color: category === btn.key ? 'white' : '#333',
                  margin: '0 8px'
                }}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>

        {/* show error only when there are no articles (so a later successful fetch clears it) */}
        {error && articles.length === 0 && (
          <div style={{
            marginBottom: '20px',
            padding: '15px',
            background: '#ffebee',
            color: '#c62828',
            borderRadius: '8px',
            textAlign: 'center'
          }}>
            {error}
          </div>
        )}

        {loading && (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <div style={{ fontSize: '18px', color: '#667eea' }}>
              📡 Loading latest news...
            </div>
          </div>
        )}

        {!loading && articles.length > 0 && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: '20px'
          }}>
            {articles.map((article, idx) => (
              <article
                key={idx}
                style={{
                  background: 'white',
                  borderRadius: '12px',
                  overflow: 'hidden',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                  transition: 'transform 0.3s, box-shadow 0.3s',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column'
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.transform = 'translateY(-5px)';
                  e.currentTarget.style.boxShadow = '0 8px 16px rgba(0,0,0,0.15)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.1)';
                }}
              >
                <ArticleImage src={article.image} title={article.title} />

                <div style={{ padding: '16px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <div style={{ fontSize: '12px', color: '#999', marginBottom: '8px' }}>
                    {article.source?.name || 'Tech News'} • {new Date(article.date).toLocaleDateString()}
                  </div>

                  <h3 style={{ margin: '0 0 10px 0', fontSize: '16px', color: '#333', fontWeight: '700', lineHeight: '1.4', flex: 1 }}>
                    {article.title}
                  </h3>

                  {article.description && (
                    <p style={{
                      margin: '0 0 12px 0',
                      fontSize: '13px',
                      color: '#666',
                      lineHeight: '1.5',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden'
                    }}>
                      {article.description}
                    </p>
                  )}

                  <a
                    href={article.url || '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ marginTop: 'auto', color: '#667eea', textDecoration: 'none', fontSize: '13px', fontWeight: '700' }}
                  >
                    Read More →
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}

        {!loading && articles.length === 0 && !error && (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: '#444' }}>
            <div style={{ fontSize: '48px', marginBottom: '20px' }}>📪</div>
            <div style={{ fontSize: '18px', fontWeight: '700' }}>No articles found for this category.</div>
            <div style={{ fontSize: '14px', marginTop: '10px' }}>Try selecting another category or check back later.</div>
          </div>
        )}
      </div>
    </main>
  );
}