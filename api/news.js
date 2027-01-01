module.exports = async (req, res) => {
  const { endpoint, ...params } = req.query;
  // Use NEWS_API_KEY (backend) or REACT_APP_KEY_NEWS (fallback/local)
  const apiKey = process.env.NEWS_API_KEY || process.env.REACT_APP_KEY_NEWS;

  if (!endpoint) {
    return res.status(400).json({ status: 'error', message: 'Missing endpoint parameter' });
  }

  const queryParams = new URLSearchParams({ ...params, apiKey }).toString();
  const url = `https://newsapi.org/v2/${endpoint}?${queryParams}`;

  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'JournalApp/1.0',
        'X-Api-Key': apiKey
      }
    });
    const data = await response.json();
    // One answer serves everybody for three hours. The free account may ask 50 questions in 12
    // hours and a full paper takes seven, so without this the eighth visitor gets no news.
    if (response.ok && data.status === 'ok' && endpoint === 'top-headlines') {
      res.setHeader('Cache-Control', 'public, s-maxage=10800, stale-while-revalidate=86400, stale-if-error=86400');
    }
    res.status(response.status).json(data);
  } catch (error) {
    console.error('Proxy error:', error);
    res.status(500).json({ status: 'error', message: 'Internal Server Error' });
  }
};
