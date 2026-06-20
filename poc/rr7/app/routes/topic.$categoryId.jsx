import { Link, useLoaderData } from "react-router";
import styled from "styled-components";
import { getByCategory, getCategory } from "../data/index.js";

export async function loader({ params }) {
  const category = getCategory(params.categoryId);
  if (!category) throw new Response("Not Found", { status: 404 });
  const explainers = getByCategory(params.categoryId).map((e) => ({
    slug: e.slug,
    title: e.title,
    promise: e.promise,
    readingTime: e.readingTime,
  }));
  return { category, explainers };
}

export function meta({ data }) {
  if (!data?.category) return [{ title: "Not found · Journal" }];
  const c = data.category;
  const canonical = `https://journalofficial.com/topic/${c.id}`;
  return [
    { title: `${c.label} · Journal` },
    { name: "description", content: `Explainers in ${c.label}.` },
    { tagName: "link", rel: "canonical", href: canonical },
    {
      "script:ld+json": {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Journal", item: "https://journalofficial.com/" },
          { "@type": "ListItem", position: 2, name: c.label, item: canonical },
        ],
      },
    },
  ];
}

const Title = styled.h1`
  font-size: clamp(1.8rem, 1.3rem + 2.5vw, 2.6rem);
  letter-spacing: -0.03em;
`;
const Card = styled.li`
  list-style: none;
  border-top: 1px solid ${({ theme }) => theme.border};
  padding: 1rem 0;
  h3 { margin: 0 0 0.25rem; }
  p { margin: 0; color: ${({ theme }) => theme.textSecondary}; }
`;

export default function TopicRoute() {
  const { category, explainers } = useLoaderData();
  return (
    <main className="wrap">
      <Title>{category.label}</Title>
      <ul style={{ padding: 0, margin: 0 }}>
        {explainers.map((e) => (
          <Card key={e.slug}>
            <h3><Link to={`/explained/${e.slug}`}>{e.title}</Link></h3>
            <p>{e.promise}</p>
          </Card>
        ))}
      </ul>
    </main>
  );
}
