import { deriveArticleId } from '../utils/articleId';

export function searchNews(query) {
  return function (dispatch) {
    const url = `/api/news?endpoint=everything&q=${query}`;
    return fetch(url)
      .then((res) => res.json())
      .then((res) => {
        if (res.status === 'ok') {
          const articles = res.articles.map((a) => ({ ...a, _id: deriveArticleId(a) }));
          dispatch({ type: 'SEARCH_NEWS_SUCCESS', payload: articles });
        } else {
          console.error('NewsAPI Error (SEARCH_NEWS):', res.message || 'Unknown error');
        }
      })
      .catch((err) => {
        console.error('Fetch Error:', err);
      });
  };
}
