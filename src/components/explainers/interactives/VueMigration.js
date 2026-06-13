import React, { useState } from 'react';
import styled from 'styled-components';
import TwoPaneCompare from './TwoPaneCompare';
import ChecklistWidget from './ChecklistWidget';

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const TabRow = styled.div`
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
`;

const Tab = styled.button.withConfig({
  shouldForwardProp: (p) => !['$active'].includes(p),
})`
  font-family: var(--font-mono);
  font-size: 0.72rem;
  padding: 0.35rem 0.875rem;
  border-radius: 6px;
  border: 1px solid ${({ theme, $active }) => $active ? theme.accent : theme.border};
  background: ${({ theme, $active }) => $active ? theme.accent + '18' : theme.surface};
  color: ${({ theme, $active }) => $active ? theme.accent : theme.textSecondary};
  cursor: pointer;
  transition: all 0.15s;
`;

const Caption = styled.p`
  font-size: 0.85rem;
  color: ${({ theme }) => theme.textSecondary};
  line-height: 1.6;
`;

const MIGRATION_CHECKLIST = [
  { id: 'vm-1', category: 'Preparation', text: 'Upgrade to Vue 2.7 first (backports Composition API, buying time for gradual migration)' },
  { id: 'vm-2', category: 'Preparation', text: 'Audit all third-party Vue component libraries for Vue 3 compatibility' },
  { id: 'vm-3', category: 'Preparation', text: 'Enable Vue 3 compat build and collect all deprecation warnings' },
  { id: 'vm-4', category: 'Breaking Changes', text: 'Remove all $children references (Vue 3 removed this)' },
  { id: 'vm-5', category: 'Breaking Changes', text: 'Replace event bus ($on/$off) with small explicit emitter modules' },
  { id: 'vm-6', category: 'Breaking Changes', text: 'Replace all template filters with computed properties or plain functions' },
  { id: 'vm-7', category: 'Breaking Changes', text: 'Replace Vue.set() with direct assignment (Proxy-based reactivity handles it)' },
  { id: 'vm-8', category: 'Breaking Changes', text: 'Update all array mutations (index assignment) to use splice or direct reassignment' },
  { id: 'vm-9', category: 'API Updates', text: 'Replace Vue.component() with app.component() (per-app instead of global)' },
  { id: 'vm-10', category: 'API Updates', text: 'Migrate to new v-model syntax (modelValue prop + update:modelValue event)' },
  { id: 'vm-11', category: 'API Updates', text: 'Replace functional components in SFCs with regular components (simpler in Vue 3)' },
  { id: 'vm-12', category: 'Testing', text: 'Run production error monitoring sliced by route to catch stale views (not just crashes)' },
  { id: 'vm-13', category: 'Testing', text: 'Test reactivity edge cases: arrays mutated by index, dynamically added object properties' },
];

const COMPARISONS = [
  {
    id: 'global',
    label: 'App creation',
    caption: 'Vue 3 creates an app instance. Configuration is per-app, not global. This means multiple independent Vue apps can coexist in one page with different configs.',
    left: { label: 'Vue 2', content: '<pre>import Vue from \'vue\'\nimport App from \'./App.vue\'\n\nVue.use(SomePlugin)\nVue.component(\'GlobalComp\', Component)\n\nnew Vue({\n  render: h =&gt; h(App)\n}).$mount(\'#app\')</pre>' },
    right: { label: 'Vue 3', content: '<pre>import { createApp } from \'vue\'\nimport App from \'./App.vue\'\n\nconst app = createApp(App)\napp.use(SomePlugin)\napp.component(\'GlobalComp\', Component)\napp.mount(\'#app\')</pre>' },
  },
  {
    id: 'vmodel',
    label: 'v-model',
    caption: 'Vue 2 v-model was a convenience shorthand for one specific event/prop combo. Vue 3 makes it explicit and supports multiple v-model bindings on the same component.',
    left: { label: 'Vue 2', content: '<pre>&lt;!-- parent --&gt;\n&lt;MyInput v-model="text" /&gt;\n\n&lt;!-- child had to use --&gt;\nprop: \'value\'\nemit: \'input\'</pre>' },
    right: { label: 'Vue 3', content: '<pre>&lt;!-- parent --&gt;\n&lt;MyInput v-model="text" /&gt;\n\n&lt;!-- child uses --&gt;\nprop: \'modelValue\'\nemit: \'update:modelValue\'</pre>' },
  },
  {
    id: 'options',
    label: 'Options API still works',
    caption: 'You do not have to rewrite everything. Options API components work in Vue 3. Migrate only when a component has shared logic worth extracting into a composable.',
    left: { label: 'Vue 2 Options API', content: '<pre>&lt;script&gt;\nexport default {\n  data() {\n    return { count: 0 }\n  },\n  methods: {\n    increment() { this.count++ }\n  }\n}\n&lt;/script&gt;</pre>' },
    right: { label: 'Vue 3 (same style still works)', content: '<pre>&lt;script&gt;\nexport default {\n  data() {\n    return { count: 0 }\n  },\n  methods: {\n    increment() { this.count++ }\n  }\n}\n&lt;/script&gt;\n\n// No rewrite needed for simple components</pre>' },
  },
];

const VueMigration = () => {
  const [view, setView] = useState('checklist');
  const [activeComp, setActiveComp] = useState(COMPARISONS[0]);

  return (
    <Wrapper>
      <TabRow>
        <Tab $active={view === 'checklist'} onClick={() => setView('checklist')}>Migration Checklist</Tab>
        <Tab $active={view === 'compare'} onClick={() => setView('compare')}>API Differences</Tab>
      </TabRow>

      {view === 'checklist' ? (
        <ChecklistWidget items={MIGRATION_CHECKLIST} storageKey="journal_vue_migration" />
      ) : (
        <>
          <TabRow>
            {COMPARISONS.map((c) => (
              <Tab key={c.id} $active={activeComp.id === c.id} onClick={() => setActiveComp(c)} style={{ fontSize: '0.68rem' }}>
                {c.label}
              </Tab>
            ))}
          </TabRow>
          <TwoPaneCompare left={activeComp.left} right={activeComp.right} />
          <Caption>{activeComp.caption}</Caption>
        </>
      )}
    </Wrapper>
  );
};

export default VueMigration;
