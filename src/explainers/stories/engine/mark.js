/* eslint-disable */
// From the Dear Memory focus timers, unchanged: src/components/journey/language/mark.js
// What a sentence is about, for those who need no more of the language than that (see glyph.js).
export const hash = (text) => { let h = 2166136261; for (let i = 0; i < text.length; i += 1) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return h >>> 0; };

// The sentence of a day in Tasks: every task that is done writes a part of it. It goes by the day
// alone, so that one more task does not turn it into another.
export const dayMark = (day) => ({ start: hash(`day ${day}`) * 1000, minutes: 90, kind: 'deep-work' });

// And of a session that has been written down. `kinds`: which category each activity is of.
export const markOf = (session, kinds) => ({ start: session.start, minutes: session.durationMin, kind: kinds.get(session.activityId) });
