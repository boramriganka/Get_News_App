// Context Bridge data model (PRD §5.1)
// Bridges connect news stories to Journal explainers.
// compositeScore is a weighted combination of four signals; threshold is 0.70
// (initial hypothesis — must be calibrated against editorial evaluation set before launch).
// Editorial overrides always show regardless of score.

const bridges = [
  {
    id: 'bridge-001',
    relationshipType: 'explains-background',
    scoring: {
      semanticRelevance:  0.85,
      conceptualCoverage: 0.80,
      topicEntityOverlap: 0.90,
      freshness:          0.88,
      compositeScore:     0.86,
    },
    threshold: 0.70,
    editorialOverride: true,
    hidden: false,
    newsStory: {
      id:          'story-ai-agents-001',
      headline:    'New benchmark exposes weaknesses in AI coding agents',
      source:      'The Verge',
      url:         'https://www.theverge.com',
      publishedAt: '2026-06-20T09:00:00Z',
    },
    explainer: {
      slug:        'how-chatgpt-works',
      headline:    'How ChatGPT works — and why it sometimes gets things wrong',
      topic:       'AI',
      readMinutes: 8,
      updatedAt:   '2026-05-15T00:00:00Z',
    },
    analytics: {
      impressions:     0,
      clicks:          0,
      explainerClicks: 0,
      newsClicks:      0,
      isEditorial:     true,
    },
  },
];

const THRESHOLD = 0.70;

export function getBridgesForExplainer(slug) {
  return bridges.filter(
    (b) =>
      !b.hidden &&
      b.explainer.slug === slug &&
      (b.editorialOverride || b.scoring.compositeScore >= THRESHOLD)
  );
}

export function getBridgesForStory(storyId) {
  return bridges.filter(
    (b) =>
      !b.hidden &&
      b.newsStory.id === storyId &&
      (b.editorialOverride || b.scoring.compositeScore >= THRESHOLD)
  );
}

export function getBridgesByTopic(topic) {
  return bridges.filter(
    (b) =>
      !b.hidden &&
      b.explainer.topic === topic &&
      (b.editorialOverride || b.scoring.compositeScore >= THRESHOLD)
  );
}

export default bridges;
