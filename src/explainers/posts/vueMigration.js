const vueMigration = {
  slug: 'vue-2-to-3-migration-simplified',
  title: "Moving From Vue 2 to Vue 3",
  promise: "What breaks, what gets better, and an order to do it in.",
  category: 'vue',
  publishedAt: '2026-06-01',
  featured: false,
  interactiveId: 'VueMigration',
  sections: [
    {
      type: 'what',
      content: "Vue 2 no longer gets updates, so many teams have to move to Vue 3. Most of your code will keep working. The work lies in a handful of changes and, above all, in the libraries you depend on.",
    },
    {
      type: 'visual',
    },
    {
      type: 'howItWorks',
      content: {
        simple: "It’s like moving house. You don’t carry everything at once. First see what won’t fit, then get rid of what you don’t need, then move room by room while you still live there.",
        dev: "An order that works: go to Vue 2.7, which already has the Composition API. List your libraries and check whether each one supports Vue 3. Then switch to the compatibility build, which runs Vue 3 and warns about everything old. Fix one kind of warning at a time, and take the build out at the end.",
        interview: "Most of it follows from two changes. Reactivity now uses proxies, so new properties and array indexes are noticed without `Vue.set`. And global settings belong to one app, so `new Vue()` and `Vue.use()` become `createApp()` and `app.use()`.",
      },
    },
    {
      type: 'example',
      content: {
        simple: "Date pickers and table components are where teams get stuck. Your own code can be ready in a week, and then one library has no version for Vue 3.",
        dev: "The one that catches people is `v-model` on your own components. The prop is now `modelValue` and the event `update:modelValue`. Nothing crashes. The field just stops updating.",
        interview: "Asked to plan it, start with the libraries, since they decide the length. Keep releasing during the move. A branch that lives for three months is the real risk.",
      },
    },
    {
      type: 'confusion',
      content: {
        simple: "You don’t have to rewrite your components in the new style. The old one still works in Vue 3.",
        dev: "The compatibility build is a tool for moving and not a place to stay. It’s larger, and it hides problems that are still there.",
        interview: "Options API against Composition API is a separate decision. Mixing it into the migration doubles the work and makes errors hard to trace.",
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: "Check the libraries first. Then go step by step.",
        dev: "2.7, libraries, compatibility build, one warning at a time.",
        interview: "Keep it releasable, and don’t rewrite along the way.",
      },
    },
  ],
};

export default vueMigration;
