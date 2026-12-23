import { Link } from "react-router";
import styled from "styled-components";
import { allExplainers, CATEGORIES } from "../data/index.js";

const H1 = styled.h1`
  font-size: clamp(2rem, 1.4rem + 3vw, 3rem);
  letter-spacing: -0.03em;
  margin: 1rem 0 0.25rem;
`;
const Lead = styled.p`
  color: ${({ theme }) => theme.textSecondary};
  font-size: 1.15rem;
`;
const Row = styled.li`
  list-style: none;
  border-top: 1px solid ${({ theme }) => theme.border};
  padding: 0.85rem 0;
`;

export const meta = () => [
  { title: "Journal — Understand technology" },
  { name: "description", content: "RR7 Framework Mode PoC home." },
];

export default function Home() {
  return (
    <main className="wrap">
      <H1>Architecture PoC</H1>
      <Lead>
        React Router v7 Framework Mode, server-rendered, in the real Journal palette.
      </Lead>
      <h2>Explainers</h2>
      <ul style={{ padding: 0, margin: 0 }}>
        {allExplainers.map((e) => (
          <Row key={e.slug}>
            <Link to={`/explained/${e.slug}`}>{e.title}</Link>
          </Row>
        ))}
      </ul>
      <h2>Topics</h2>
      <ul style={{ padding: 0, margin: 0 }}>
        {CATEGORIES.map((c) => (
          <Row key={c.id}>
            <Link to={`/topic/${c.id}`}>{c.label}</Link>
          </Row>
        ))}
      </ul>
    </main>
  );
}
