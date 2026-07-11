import { useEffect } from 'react';

export function useRobotsMeta(content) {
  useEffect(() => {
    let meta = document.querySelector('meta[name="robots"]');
    const prev = meta?.content ?? null;
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'robots';
      document.head.appendChild(meta);
    }
    meta.content = content;
    return () => {
      if (prev === null && meta.parentNode) {
        meta.parentNode.removeChild(meta);
      } else if (meta.parentNode) {
        meta.content = prev;
      }
    };
  }, [content]);
}
