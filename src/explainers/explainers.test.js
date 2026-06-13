import allExplainers from './index';

const KNOWN_INTERACTIVE_IDS = [
  'TokenPipeline', 'TokenPredictor', 'AttentionMatrix', 'RAGDemo', 'AgentSteps',
  'RenderTree', 'EventLoop', 'PromiseTimeline', 'ReactVueCompare', 'AIDevWorkflow',
  'PRChecklist', 'ColorSystemsDemo', 'ColorPaletteExplorer', 'VueMigration', 'PortfolioRubric',
];

const MODE_BEARING_TYPES = new Set(['analogy', 'why', 'howItWorks', 'example', 'confusion', 'takeaway']);
const REQUIRED_SECTIONS = ['what', 'analogy', 'why', 'howItWorks', 'visual', 'example', 'confusion', 'takeaway'];

// Recursively finds em dashes (U+2014) and en dashes (U+2013) in any value
const findDashes = (value, path = '') => {
  const issues = [];
  if (typeof value === 'string') {
    if (value.includes('—')) issues.push(`em dash at ${path}`);
    if (value.includes('–')) issues.push(`en dash at ${path}`);
  } else if (Array.isArray(value)) {
    value.forEach((v, i) => issues.push(...findDashes(v, `${path}[${i}]`)));
  } else if (value && typeof value === 'object') {
    Object.entries(value).forEach(([k, v]) => issues.push(...findDashes(v, `${path}.${k}`)));
  }
  return issues;
};

it('all explainers have required fields', () => {
  for (const e of allExplainers) {
    expect(typeof e.slug).toBe('string');
    expect(typeof e.title).toBe('string');
    expect(typeof e.promise).toBe('string');
    expect(typeof e.category).toBe('string');
    expect(typeof e.readingTime).toBe('number');
    expect(Array.isArray(e.sections)).toBe(true);
    expect(e.sections.length).toBeGreaterThan(0);
  }
});

it('all explainers have the required section types', () => {
  for (const e of allExplainers) {
    const types = e.sections.map((s) => s.type);
    for (const required of REQUIRED_SECTIONS) {
      expect(types).toContain(required);
    }
  }
});

it('all mode-bearing sections have simple, dev, and interview variants', () => {
  for (const e of allExplainers) {
    for (const section of e.sections) {
      if (!MODE_BEARING_TYPES.has(section.type)) continue;
      expect(typeof section.content).toBe('object');
      expect(typeof section.content.simple).toBe('string');
      expect(typeof section.content.dev).toBe('string');
      expect(typeof section.content.interview).toBe('string');
      // minimum 50 chars per mode to ensure real content
      expect(section.content.simple.length).toBeGreaterThan(50);
      expect(section.content.dev.length).toBeGreaterThan(50);
      expect(section.content.interview.length).toBeGreaterThan(50);
    }
  }
});

it('all explainer interactiveIds are registered', () => {
  for (const e of allExplainers) {
    if (e.interactiveId) {
      expect(KNOWN_INTERACTIVE_IDS).toContain(e.interactiveId);
    }
  }
});

it('no explainer content contains em dashes or en dashes', () => {
  for (const e of allExplainers) {
    const issues = findDashes(e, e.slug);
    if (issues.length > 0) {
      throw new Error(`Dash characters found in ${e.slug}:\n${issues.join('\n')}`);
    }
  }
});

it('all explainers have a visual section', () => {
  for (const e of allExplainers) {
    const hasVisual = e.sections.some((s) => s.type === 'visual');
    expect(hasVisual).toBe(true);
  }
});
