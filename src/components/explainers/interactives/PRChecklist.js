import React from 'react';
import ChecklistWidget from './ChecklistWidget';

const ITEMS = [
  { id: 'pr-1', category: 'Code Quality', text: 'Does the code do what the PR description says it does?' },
  { id: 'pr-2', category: 'Code Quality', text: 'Are new functions and variables named clearly enough to explain themselves?' },
  { id: 'pr-3', category: 'Code Quality', text: 'Is there any code that could be simplified without losing clarity?' },
  { id: 'pr-4', category: 'Code Quality', text: 'Are there any hardcoded values that should be constants or config?' },
  { id: 'pr-5', category: 'Logic and Edge Cases', text: 'What happens if the API returns null, empty array, or an error?' },
  { id: 'pr-6', category: 'Logic and Edge Cases', text: 'Are there off-by-one errors in loops or pagination?' },
  { id: 'pr-7', category: 'Logic and Edge Cases', text: 'Does this work for a user with no data yet (empty state)?' },
  { id: 'pr-8', category: 'Logic and Edge Cases', text: 'Is user input sanitized before it touches any backend or DOM?' },
  { id: 'pr-9', category: 'Performance', text: 'Are there unnecessary re-renders or redundant API calls?' },
  { id: 'pr-10', category: 'Performance', text: 'Are expensive operations memoized or debounced?' },
  { id: 'pr-11', category: 'Performance', text: 'Are images and assets optimized or lazy-loaded?' },
  { id: 'pr-12', category: 'Accessibility', text: 'Do interactive elements have visible focus styles?' },
  { id: 'pr-13', category: 'Accessibility', text: 'Do images have meaningful alt text (or empty alt="" if decorative)?' },
  { id: 'pr-14', category: 'Accessibility', text: 'Does color contrast meet WCAG AA (4.5:1 for body text)?' },
  { id: 'pr-15', category: 'Accessibility', text: 'Can the feature be used with a keyboard only?' },
  { id: 'pr-16', category: 'Tests', text: 'Are there tests for the new or changed behavior?' },
  { id: 'pr-17', category: 'Tests', text: 'Do existing tests still pass?' },
  { id: 'pr-18', category: 'Tests', text: 'Are edge cases (null, error, empty) covered in tests?' },
];

const PRChecklist = () => (
  <ChecklistWidget items={ITEMS} storageKey="journal_pr_checklist" />
);

export default PRChecklist;
