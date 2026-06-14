// Fisher–Yates shuffle. Returns a new array; does not mutate the input.
// Used to mix aggregated articles from all sources so the feed isn't dominated
// by whichever source happened to be fetched first.
export function shuffle(array) {
  const out = [...array];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
