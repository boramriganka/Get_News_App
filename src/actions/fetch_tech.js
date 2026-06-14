import { deriveArticleId } from '../utils/articleId';

export function fetchTech() {
  return function (dispatch) {
    // NewsAPI v2: using everything or top-headlines
    const url = `/api/news?endpoint=top-headlines&sources=the-verge,techcrunch,wired`;
    return fetch(url)
      .then((res) => res.json())
      .then((res) => {
        if (res.status === 'ok') {
          const articles = res.articles.map((a) => ({ ...a, _id: deriveArticleId(a) }));
          dispatch({ type: 'FETCH_TECH', payload: articles });
        } else {
          console.error('NewsAPI Error (FETCH_TECH):', res.message || 'Unknown error');
        }
      })
      .catch((err) => {
        console.error('Fetch Error:', err);
      });
  };
}
