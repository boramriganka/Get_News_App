import { useEffect, useState } from "react";
import { useLoaderData } from "react-router";
import styled from "styled-components";
import { getNewsBatch } from "../data/news.js";

// SSR initial state: the first batch is rendered into the HTML by the server.
export async function loader() {
  return getNewsBatch({ offset: 0, limit: 3 });
}

export const meta = () => [
  { title: "Newsroom · Journal" },
  { name: "description", content: "A focused technology newsroom." },
  { tagName: "link", rel: "canonical", href: "https://journalofficial.com/news" },
];

const Title = styled.h1`
  font-size: clamp(1.8rem, 1.3rem + 2.5vw, 2.6rem);
  letter-spacing: -0.03em;
`;
const Meta = styled.p`
  font-family: ui-monospace, Menlo, monospace;
  font-size: 0.72rem;
  color: ${({ theme }) => theme.textSecondary};
`;
const Story = styled.article`
  border-top: 1px solid ${({ theme }) => theme.border};
  padding: 1rem 0;
  h3 { margin: 0 0 0.25rem; }
  .src { font-family: ui-monospace, Menlo, monospace; font-size: 0.72rem; color: ${({ theme }) => theme.textSecondary}; }
  p { margin: 0.35rem 0 0; }
`;

export default function NewsroomRoute() {
  const initial = useLoaderData(); // present in SSR HTML
  const [batch, setBatch] = useState(initial);
  const [refreshed, setRefreshed] = useState(false);

  // Client refresh on mount: re-fetch the feed from the resource route.
  useEffect(() => {
    let alive = true;
    fetch("/api/news")
      .then((r) => r.json())
      .then((data) => {
        if (alive) {
          setBatch(data);
          setRefreshed(true);
        }
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  return (
    <main className="wrap">
      <Title>Newsroom</Title>
      <Meta>
        server batch generated {new Date(initial.generatedAt).toISOString()}
        {refreshed ? " · client-refreshed ✓" : " · refreshing…"}
      </Meta>
      {batch.items.map((s) => (
        <Story key={s.id}>
          <span className="src">{s.source} · {new Date(s.publishedAt).toUTCString()}</span>
          <h3>{s.headline}</h3>
          <p>{s.summary}</p>
        </Story>
      ))}
    </main>
  );
}
