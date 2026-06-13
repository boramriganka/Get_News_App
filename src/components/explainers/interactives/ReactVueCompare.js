import React, { useState } from 'react';
import styled from 'styled-components';
import TwoPaneCompare from './TwoPaneCompare';

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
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

const COMPARISONS = [
  {
    id: 'state',
    label: 'State',
    caption: 'React state is explicit: you call useState() and get a setter you must call. Vue state is implicit: assign to a reactive property and the UI updates automatically. Both work well, but Vue feels more like "just variables".',
    left: {
      label: 'React',
      content: `<pre>import { useState } from 'react';

function Counter() {
  const [count, setCount] = useState(0);

  return (
    &lt;button onClick={() =&gt; setCount(count + 1)}&gt;
      Count: {count}
    &lt;/button&gt;
  );
}</pre>`,
    },
    right: {
      label: 'Vue 3 (Composition API)',
      content: `<pre>&lt;script setup&gt;
import { ref } from 'vue'
const count = ref(0)
&lt;/script&gt;

&lt;template&gt;
  &lt;button @click="count++"&gt;
    Count: {{ count }}
  &lt;/button&gt;
&lt;/template&gt;</pre>`,
    },
  },
  {
    id: 'effect',
    label: 'Side effects',
    caption: 'Both frameworks need a way to run code when data changes. React uses useEffect with a dependency array. Vue uses watchEffect which automatically tracks what it reads. Vue\'s version is easier to start with; React\'s is more explicit about what triggers the effect.',
    left: {
      label: 'React',
      content: `<pre>useEffect(() =&gt; {
  document.title = \`Count: \${count}\`;
}, [count]); // re-runs when count changes</pre>`,
    },
    right: {
      label: 'Vue 3',
      content: `<pre>watchEffect(() =&gt; {
  // automatically tracks count
  document.title = \`Count: \${count.value}\`;
});</pre>`,
    },
  },
  {
    id: 'computed',
    label: 'Computed values',
    caption: 'Both frameworks have computed/derived values that only re-calculate when their inputs change. The syntax is different but the concept is identical.',
    left: {
      label: 'React',
      content: `<pre>const doubled = useMemo(
  () =&gt; count * 2,
  [count]
);

// or just:
const doubled = count * 2; // in simple cases</pre>`,
    },
    right: {
      label: 'Vue 3',
      content: `<pre>const doubled = computed(
  () =&gt; count.value * 2
)

// template: {{ doubled }}</pre>`,
    },
  },
  {
    id: 'props',
    label: 'Props',
    caption: 'Props flow down in both frameworks. The main difference: React props are plain function arguments. Vue props are declared in a defineProps() call and accessed as a reactive object.',
    left: {
      label: 'React',
      content: `<pre>function Greeting({ name, age }) {
  return &lt;p&gt;Hello {name}, age {age}&lt;/p&gt;;
}

// used as:
// &lt;Greeting name="Alice" age={30} /&gt;</pre>`,
    },
    right: {
      label: 'Vue 3',
      content: `<pre>&lt;script setup&gt;
const props = defineProps({
  name: String,
  age: Number
})
&lt;/script&gt;

&lt;!-- {{ props.name }}, {{ props.age }} --&gt;</pre>`,
    },
  },
];

const ReactVueCompare = () => {
  const [active, setActive] = useState(COMPARISONS[0]);

  return (
    <Wrapper>
      <TabRow>
        {COMPARISONS.map((c) => (
          <Tab key={c.id} $active={active.id === c.id} onClick={() => setActive(c)}>
            {c.label}
          </Tab>
        ))}
      </TabRow>
      <TwoPaneCompare left={active.left} right={active.right} />
      <Caption>{active.caption}</Caption>
    </Wrapper>
  );
};

export default ReactVueCompare;
