import styled from "styled-components";

const Section = styled.section`
  margin: 1.75rem 0;
  padding-top: 1.25rem;
  border-top: 1px solid ${({ theme }) => theme.border};
`;
const Kicker = styled.p`
  margin: 0 0 0.35rem;
  font-family: ui-monospace, Menlo, monospace;
  font-size: 0.7rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.textSecondary};
`;
const Body = styled.div`
  font-size: 1.12rem;
  p { margin: 0 0 0.75rem; }
`;

const LABELS = {
  what: "What it is",
  analogy: "Analogy",
  why: "Why it matters",
  howItWorks: "How it works",
  visual: "Visual",
  example: "Example",
  confusion: "Common confusion",
  takeaway: "Takeaway",
  deeperDive: "Deeper dive",
};

function asText(value, level) {
  if (value == null) return "";
  if (typeof value === "string") return value;
  // Level-variant blocks: { simple, technical, interview }
  if (typeof value === "object" && (value.simple || value.technical || value.interview)) {
    return value[level] ?? value.simple ?? "";
  }
  if (typeof value === "object" && typeof value.content !== "undefined") {
    return asText(value.content, level);
  }
  return "";
}

/**
 * Minimal server-renderable renderer for the real explainer `sections` blocks.
 * Crucially, level-variant blocks resolve against `level` on the SERVER, so the
 * chosen explanation level is present in the initial HTML (SEO + no flash).
 */
export function Blocks({ sections, level }) {
  return (
    <>
      {sections.map((block, i) => {
        const text = asText(block, level);
        if (!text) return null;
        const paras = String(text).split(/\n\n+/).filter(Boolean);
        return (
          <Section key={i}>
            <Kicker>{LABELS[block.type] || block.type}</Kicker>
            <Body>
              {paras.map((p, j) => (
                <p key={j}>{p}</p>
              ))}
            </Body>
          </Section>
        );
      })}
    </>
  );
}
