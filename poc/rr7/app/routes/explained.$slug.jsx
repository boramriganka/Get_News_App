import { redirect } from "react-router";
import { useLoaderData } from "react-router";
import styled from "styled-components";
import { getExplainer, getCategory } from "../data/index.js";
import { readLevel } from "../lib/cookies.js";
import { Blocks } from "../blocks.jsx";

export async function loader({ params, request }) {
  const explainer = getExplainer(params.slug);
  if (!explainer) {
    throw new Response("Not Found", { status: 404 });
  }
  const level = readLevel(request); // SSR-safe: chosen level read from cookie
  const category = getCategory(explainer.category);
  return { explainer, level, categoryName: category?.label ?? explainer.category };
}

// No-JS-safe explanation-level switch: posts a cookie, server re-renders that level.
export async function action({ request }) {
  const fd = await request.formData();
  const level = ["simple", "technical", "interview"].includes(fd.get("level"))
    ? fd.get("level")
    : "simple";
  const url = new URL(request.url);
  return redirect(url.pathname, {
    headers: {
      "Set-Cookie": `journal_reader_mode=${level}; Path=/; Max-Age=31536000; SameSite=Lax`,
    },
  });
}

export function meta({ data }) {
  if (!data?.explainer) return [{ title: "Not found · Journal" }];
  const e = data.explainer;
  // Canonical points to the base article. The explanation level lives in a cookie,
  // not the URL, so level variants are never separately indexed (PRD §7.1).
  const canonical = `https://journalofficial.com/explained/${e.slug}`;
  return [
    { title: `${e.title} · Journal` },
    { name: "description", content: e.promise },
    { tagName: "link", rel: "canonical", href: canonical },
    {
      "script:ld+json": {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: e.title,
        description: e.promise,
        author: { "@type": "Person", name: "Mriganka Bora" },
        datePublished: e.publishedAt,
        publisher: { "@type": "Organization", name: "Journal" },
        mainEntityOfPage: canonical,
      },
    },
  ];
}

const LEVELS = [
  ["simple", "ELI5"],
  ["technical", "Developer"],
  ["interview", "Interview"],
];

const Kicker = styled.p`
  font-family: ui-monospace, Menlo, monospace;
  font-size: 0.72rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.textSecondary};
  margin: 0;
`;
const Title = styled.h1`
  font-size: clamp(2rem, 1.4rem + 3vw, 3rem);
  letter-spacing: -0.03em;
  margin: 0.4rem 0 0.5rem;
`;
const Promise = styled.p`
  font-size: 1.2rem;
  color: ${({ theme }) => theme.textSecondary};
`;
const Levels = styled.form`
  display: flex;
  gap: 0.4rem;
  margin: 1.25rem 0;
  flex-wrap: wrap;
`;
const LevelBtn = styled.button`
  font: inherit;
  cursor: pointer;
  padding: 0.35rem 0.8rem;
  border-radius: 999px;
  border: 1px solid ${({ theme, $active }) => ($active ? theme.accent : theme.border)};
  background: ${({ theme, $active }) => ($active ? theme.accent : "transparent")};
  color: ${({ theme, $active }) => ($active ? theme.body : theme.text)};
`;

export default function ExplainerRoute() {
  const { explainer, level, categoryName } = useLoaderData();
  return (
    <main className="wrap">
      <Kicker>{categoryName} · {explainer.readingTime || "—"} min</Kicker>
      <Title>{explainer.title}</Title>
      <Promise>{explainer.promise}</Promise>

      <Levels method="post">
        {LEVELS.map(([id, label]) => (
          <LevelBtn key={id} name="level" value={id} $active={level === id} type="submit">
            {label}
          </LevelBtn>
        ))}
      </Levels>

      <article>
        <Blocks sections={explainer.sections} level={level} />
      </article>
    </main>
  );
}
