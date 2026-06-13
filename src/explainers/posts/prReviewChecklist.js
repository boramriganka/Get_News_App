const prReviewChecklist = {
  slug: 'frontend-pr-review-checklist',
  title: 'Frontend PR Review Checklist',
  promise: 'A great code review catches what tests do not. Here is a systematic approach that covers what matters.',
  category: 'tools',
  readingTime: 4,
  publishedAt: '2026-06-01',
  featured: false,
  premium: false,
  interactiveId: 'PRChecklist',
  sections: [
    {
      type: 'what',
      content: 'A pull request review is not just a spell-check on code. It is a quality gate, a knowledge transfer session, and a design conversation. Good frontend reviews go beyond "does this code work?" to ask: does it handle edge cases, does it perform, does it work for all users, and is it written clearly enough to maintain? This checklist covers the questions worth asking on every frontend PR.',
    },
    {
      type: 'analogy',
      content: {
        simple: 'Think of a PR review like a pilot\'s pre-flight checklist. Experienced pilots still use checklists even though they know how to fly, because checklists catch the thing your memory skips when you are focused on something else. A good PR reviewer has internalized most of these checks through experience, but having them written down means they catch the accessibility issue at the end of a long day, or the edge case they would have caught on a fresh morning.',
        dev: 'Code review is an investment with compounding returns. Catching a null pointer before merge takes 2 minutes. Catching it in production debugging takes 2 hours plus an incident report. A thorough review culture also raises the quality of PRs submitted, because developers who know their code will be reviewed write code they would be comfortable explaining. The checklist below is a framework, not a bureaucratic requirement. Experienced reviewers internalize it; the list is most valuable for developers building the habit.',
        interview: 'Code review is a core engineering process that surfaces in almost every senior engineering interview. The competency being tested: can you identify subtle bugs, performance issues, and maintainability problems from a static reading of code? Can you communicate feedback in a way that improves the code without demoralizing the author? The ability to read unfamiliar code critically and leave specific, actionable comments is a practiced skill, not just technical knowledge.',
      },
    },
    {
      type: 'why',
      content: {
        simple: 'Automated tests catch regressions in known behavior. Code reviews catch the edge cases you did not think to test, the performance issue that will only matter at scale, the accessibility problem that affects screen reader users, and the security issue that looks like normal code. They also spread knowledge: every review is a chance to learn how a colleague thinks about problems, and to have your own thinking challenged.',
        dev: 'The ROI of code review comes from the asymmetry between find-and-fix costs at different stages. Finding a bug in review costs 20-40 minutes. Finding it in QA costs hours plus regression test updates. Finding it in production costs incident response time, customer trust, and potentially revenue. For security issues, the calculus is even more extreme. Accessibility issues caught in review take minutes to fix; retrofitting accessibility into a shipped product is a multi-month project.',
        interview: 'Code review also serves as a forcing function for code quality at the authoring stage. Developers who know their code will be reviewed tend to write clearer names, avoid shortcuts, and document non-obvious decisions. Studies at Microsoft and Google show that team code review practices are a stronger predictor of code quality metrics than individual developer experience. The review culture creates a feedback loop: better code gets written because reviewers will catch worse code.',
      },
    },
    {
      type: 'howItWorks',
      content: {
        simple: 'The checklist above covers four areas: code quality (does the code do what it says, is it readable, are there obvious simplifications?), logic and edge cases (what happens with null, empty, or unexpected inputs?), performance (are there unnecessary expensive operations?), accessibility (can all users use this feature?), and tests (is the behavior covered?). Work through each area methodically. Not every item applies to every PR: a CSS change has different concerns than an API integration.',
        dev: 'A review should answer: (1) Correctness: does this code do what the PR description says? (2) Edge cases: what inputs or states were not tested? Null, empty array, network error, concurrent updates. (3) Performance: is there an O(n^2) operation where O(n) is possible? Are expensive operations running too frequently? (4) Security: is user input validated, sanitized, and treated as untrusted? (5) Accessibility: can keyboard users and screen reader users complete this flow? (6) Tests: does the test coverage reflect the actual risk profile of this change?',
        interview: 'In a senior engineering interview, code review ability is tested through "what would you change about this code?" questions. The best answers show awareness of correctness, performance, maintainability, and readability, not just stylistic preferences. Show that you distinguish between "I prefer X" (a suggestion) and "this will fail when Y happens" (a required change). Show that you leave specific, actionable comments ("line 34: fetchUser is called in a loop; consider fetching all IDs in a single call using the batch API") rather than vague concerns ("this could be more efficient").',
      },
    },
    {
      type: 'visual',
    },
    {
      type: 'example',
      content: {
        simple: 'Use the checklist above on your next PR review. Notice how many items you check instinctively already, and which ones you tend to skip. The most commonly skipped: accessibility (focused styles, color contrast, keyboard navigation) and error states (what happens when the API call fails?). These are the bugs that make it to production most often, because they are not obvious from reading the happy path.',
        dev: 'A pattern that catches many issues: mentally run the PR through three users. (1) The user with a slow connection who sees the loading state for 10 seconds. Does the loading state look right? Is there a skeleton? Can they interact with other parts of the page? (2) The user whose API call fails. Does the error state display? Can they retry? Is the error message helpful? (3) The user who tabs through the form with a keyboard. Does focus move correctly? Are all interactive elements reachable?',
        interview: 'In a take-home code review exercise (common in senior engineering interviews), the things that distinguish strong candidates: catching behavior bugs (not just style issues), explaining the impact ("this will fail for users with empty carts"), suggesting the fix rather than just identifying the problem, and noting what the code does well in addition to what could be improved. The ratio of bugs found to style nits is a signal of review quality.',
      },
    },
    {
      type: 'confusion',
      content: {
        simple: 'The common confusion: code review is about approval, not collaboration. Good code review is a conversation, not a gatekeeping exercise. If the reviewer finds something confusing, the right response is often "I am not sure I understand what this does, could you explain?" not "this is wrong, change it." The goal is to ship better code with a developer who understands why it is better, not to demonstrate the reviewer\'s knowledge at the author\'s expense.',
        dev: 'A practical confusion: blocking a PR for non-blocking issues. Not everything found in review needs to block the merge. Distinguish between: (1) bugs that will cause incorrect behavior (blocking), (2) potential performance issues that may matter at scale (potentially blocking, needs discussion), (3) style preferences and minor readability suggestions (non-blocking, use "nit:" prefix). Treating all feedback as equal in importance creates friction without improving quality, and trains authors to submit smaller PRs to avoid the review cost.',
        interview: 'The professional code review framing: reviews are about the code, not the author. "This function does X but the requirements say Y" is better than "you wrote this wrong." Specific and factual feedback is easier to act on and less likely to create defensiveness. The "nit" convention (for non-blocking style suggestions) is widely used in professional engineering teams. Learning to express disagreement about technical decisions as tradeoff discussions ("this approach has lower latency but requires more memory; is that the right trade-off here?") is a hallmark of senior engineering communication.',
      },
    },
    {
      type: 'takeaway',
      content: {
        simple: 'Good code review is systematic, not instinctive. Cover: does the code match the intent, does it handle bad inputs, does it perform, can all users use it, and is it tested? These four areas catch most of the bugs that make it to production. The checklist above is a starting point. Over time, you will internalize these checks and build your own patterns based on the specific failure modes of your codebase and team.',
        dev: 'Review the code, not the developer. Be specific and factual. Distinguish blocking issues from suggestions. Catch correctness first, then performance, then style. The most valuable reviews find the one bug that would have taken an hour to debug in production, not the fifteen style nits that could have been handled by a linter. And always find at least one thing to praise: seeing what is done well is as important for your model of good code as seeing what could be improved.',
        interview: 'Code review ability signals: seniority (you know what failure modes to look for from experience), communication (you can give feedback that improves code without creating friction), and architectural awareness (you understand the broader implications of a local change). Practice by reviewing open source PRs in areas you know well. The fastest way to improve your reviews is to track: did the bugs I flagged actually cause problems? This builds a calibrated sense of where to focus attention.',
      },
    },
    {
      type: 'deeperDive',
      content: 'Google\'s engineering practices documentation on code review ("How to do a code review") is one of the most thorough and widely referenced guides. The "Code Review Best Practices" article by Trisha Gee covers the communication dimension. For automated enforcement of the mechanical parts of review (formatting, basic errors), ESLint with type-aware rules and a Prettier config removes entire categories from the review conversation, freeing reviewers to focus on logic and design.',
      links: [
        { label: 'Google Engineering Practices: Code Review', url: 'https://google.github.io/eng-practices/review/' },
        { label: 'WCAG Contrast Checker', url: 'https://webaim.org/resources/contrastchecker/' },
      ],
    },
  ],
};

export default prReviewChecklist;
