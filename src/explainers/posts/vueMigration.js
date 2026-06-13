const vueMigration = {
  slug: 'vue-2-to-3-migration-simplified',
  title: 'Vue 2 to 3 Migration, Simplified',
  promise: 'Vue 3 is not a rewrite of your app. It is a set of targeted breaking changes and better APIs. Here is the path.',
  category: 'vue',
  readingTime: 4,
  publishedAt: '2026-06-01',
  featured: false,
  premium: false,
  interactiveId: 'VueMigration',
  sections: [
    {
      type: 'what',
      content: 'Vue 3 was a ground-up rewrite of Vue\'s internals, but not a rewrite of your app. The template syntax, Options API, and most of the component model still work. What changed: the reactivity system (Object.defineProperty -> Proxy), the global API (new Vue() -> createApp()), some small breaking changes in templates and lifecycle hooks, and the addition of the Composition API as an opt-in alternative. The migration is manageable. The key is doing it in the right order.',
    },
    {
      type: 'analogy',
      content: {
        simple: 'Migrating from Vue 2 to Vue 3 is less like moving to a new house and more like renovating the kitchen in your existing house. The layout is the same, your furniture fits, and you can keep living there during construction. Some cabinets have moved. A few appliances changed models. One pipe system is entirely different underneath, but the faucets work the same way. The renovation is worth doing, but you do not need to empty the house first.',
        dev: 'The staged migration approach: Vue 2.7 is the bridge. It backports the Composition API to Vue 2, meaning you can start adopting the new patterns before committing to Vue 3. Then the Vue 3 compat build boots Vue 3 with Vue 2 shims, giving you a running application that flags every incompatibility as a warning. Each warning category is a migration ticket. The compat build lets you migrate incrementally, removing shims as each category is resolved, until you are on native Vue 3 with all shims removed.',
        interview: 'The Vue 2 to 3 migration demonstrates framework evolution strategy. Vue used semantic versioning (major version) to introduce breaking changes that could not be made backwards-compatible (reactivity system rewrite, global API restructuring). The compat build is a temporary shim layer that prevented the ecosystem disruption of an abrupt cutover. This pattern (provide a compatibility layer, emit deprecation warnings, set a sunset date for the compat layer) is a standard major framework migration strategy. React 18 used a similar approach for concurrent mode adoption.',
      },
    },
    {
      type: 'why',
      content: {
        simple: 'Vue 3 is faster, smaller, and has better TypeScript support. The Proxy-based reactivity system handles dynamic property additions and array mutations that Vue 2 missed. The Composition API solves the code organization problem that mixins created. The build size is smaller. And critically: Vue 2 reached end of life in December 2023, meaning no more security patches. If your production application still runs Vue 2, you are accumulating security risk with every day that passes.',
        dev: 'From a developer experience perspective, the Composition API is the most significant Vue 3 improvement. The Options API scattered one logical concern across data, computed, methods, watch, and lifecycle hooks. The Composition API collocates all code for one concern in a composable function. This makes large components navigable and logic reusable without mixins. The TypeScript improvements are also significant: the Composition API has much better type inference than Options API, because function return types are inferrable in a way that object method return types are not.',
        interview: 'Vue 3\'s Proxy-based reactivity system has specific performance characteristics worth understanding: Proxy is lazily reactive (properties are only made reactive when accessed, not at initialization time), which improves initial component mount performance. Vue 3\'s compiler can also emit static optimization flags (hoistStatic, patchFlag) that let the virtual DOM diffing algorithm skip static content entirely. These combine to make Vue 3 significantly faster than Vue 2 on the benchmarks, particularly for large component trees with mostly static content.',
      },
    },
    {
      type: 'howItWorks',
      content: {
        simple: 'The migration checklist above covers the key breaking changes. The highest-impact items are: removing the event bus ($on/$off were removed), updating v-model (the prop/event names changed), and replacing Vue.component / Vue.use / new Vue with createApp(). Most of the daily-use API (templates, components, lifecycle hooks) works identically. The Composition API is opt-in: Options API components run unchanged in Vue 3.',
        dev: 'The compat build approach: (1) npm install vue@^3 @vue/compat @vue/compiler-dom, (2) create the app with the compat build: import { createCompatVue } from "@vue/compat", (3) run your test suite and check the browser console. Every Vue 2 deprecation appears as a warning with the exact component and code location. Group warnings by category, create tickets per category, resolve in order from easiest to hardest. The typical order: global API updates first (mechanical, one-pass refactor), then event bus replacements, then filters, then third-party library issues (the hardest, may require fork or replacement).',
        interview: 'The Vue 3 migration has two distinct phases that require different skills: the mechanical migration (replace deprecated APIs with their Vue 3 equivalents, run the compat build, fix warnings) and the optional modernization (adopt the Composition API, TypeScript, Vite, and Pinia). The mechanical migration is a project with a defined endpoint. The modernization is an ongoing improvement with no fixed endpoint. Conflating them in planning is a common mistake: they should be tracked and resourced separately. The mechanical migration is required (security, EOL). The modernization is valuable but optional.',
      },
    },
    {
      type: 'visual',
    },
    {
      type: 'example',
      content: {
        simple: 'The checklist above gives you the migration items organized by category. Start with "Preparation" items (upgrading to Vue 2.7, auditing dependencies). These are risk-free and give you the most information about what the full migration will cost. The "Breaking Changes" section is the actual work. Track progress with checkboxes. The whole checklist is persistent so you can use it across multiple work sessions.',
        dev: 'A real migration sequence on a medium-sized application (80 components): (1) Vue 2.7 upgrade: 1 day, zero breaking changes, gains Composition API for new components. (2) Dependency audit: 1 day, found 3 libraries requiring replacement. (3) Library replacements: 5 days. (4) Compat build setup and warning audit: 1 day, produced 47 warnings across 8 categories. (5) Resolving compat warnings by category: 15 days. (6) Removing compat build: 1 day (final validation). Total: approximately 25 working days for a medium application. The largest chunk was third-party library migration.',
        interview: 'The Vue 2 EOL question has a correct technical answer: Vue 2.7 was the final release, December 31 2023. After that date, security vulnerabilities in Vue 2 are not patched. For teams still on Vue 2 in 2025+, the migration is a security requirement, not a technical nicety. The correct framing for stakeholders: "we are not upgrading for new features; we are upgrading to remain in a supported security state." This framing tends to unlock resource allocation that "we want to use the Composition API" does not.',
      },
    },
    {
      type: 'confusion',
      content: {
        simple: 'The biggest confusion: thinking the Composition API replaces the Options API and you must rewrite everything. You do not. The Composition API is additive in Vue 3. Options API components run unchanged. The recommendation is to use Composition API for new components and components with complex logic, and leave working Options API components alone. There is no prize for rewriting a 20-line display component that works perfectly.',
        dev: 'A technical confusion about Proxy reactivity: destructuring a reactive object loses reactivity. const { count } = reactive({ count: 0 }) gives you a plain number, not a reactive ref. The fix: use toRefs() to convert reactive object properties to individual refs that maintain their connection to the original object: const { count } = toRefs(reactive({ count: 0 })). Now count.value is reactive. This trips up developers coming from Vue 2 where Object.defineProperty was applied at initialization and destructuring also lost reactivity (though less obviously).',
        interview: 'The Pinia vs Vuex question comes up in every Vue 3 interview. Vuex 4 works with Vue 3 but Pinia is the official recommendation for new projects and migrations. Pinia differences: no mutations (state is changed directly in actions, simpler mental model), better TypeScript inference (store types are inferred from the store definition, no manual typing), devtools integration, and smaller bundle size. The migration from Vuex to Pinia is separate from the Vue 2 to 3 migration and should be planned independently if the team decides to adopt it.',
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: 'Vue 2 to Vue 3 migration is a systematic project, not a crisis. Use the compat build to find all incompatibilities before committing. Fix them by category, starting with the mechanical (global API changes) and ending with the hardest (third-party library replacements). Adopt the Composition API for new code and leave old Options API code working. The migration is worth doing because Vue 2 is end-of-life and the security risk grows every day you delay.',
        dev: 'The migration playbook: Vue 2.7 (day 0, free Composition API), dependency audit (days 1-5, identify blockers), compat build and warning audit (days 5-7, scope the work), category-by-category resolution (weeks 2-6, mechanical migration), compat build removal (final validation). Track the Vue 3 compat build warning output as your bug tracker during migration. Every resolved category is a concrete step toward the finish line.',
        interview: 'Vue 2 to 3 migration is a system design problem as much as a technical one. The design decisions: compat build vs. full rewrite, migration schedule (all at once vs. gradual), whether to also adopt Pinia and Vite as part of the same project (usually: no, separate concerns). The technical risks: third-party libraries that do not have Vue 3 versions, custom directives using internal Vue APIs, code relying on Vue 2 reactivity edge cases. The process that works: automate detection (compat build), measure scope (warning count by category), sequence by risk (lowest risk first), validate continuously (test suite after each category).',
      },
    },
    {
      type: 'deeperDive',
      content: 'The official Vue 3 migration guide covers every breaking change with before/after examples. The Vue 3 compat build README explains the migration mode configuration. The Composition API RFC explains the design decisions and shows how composables replace mixins. Pinia\'s documentation includes a migration guide from Vuex. For large codebase migrations, the VueDemi library enables libraries to support both Vue 2 and Vue 3 simultaneously, which is useful when migrating a component library in parallel with the application.',
      links: [
        { label: 'Vue 3 Migration Guide', url: 'https://v3-migration.vuejs.org/' },
        { label: 'Pinia documentation', url: 'https://pinia.vuejs.org/' },
      ],
    },
  ],
};

export default vueMigration;
