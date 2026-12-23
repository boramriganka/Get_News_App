// Parameter arithmetic for a Mixtral-shaped transformer. The defaults are
// Mixtral 8x7B's published dimensions.
export const MIXTRAL = { dim: 4096, hidden: 14336, layers: 32, kvDim: 1024, vocab: 32000 };

export function countParams({ experts, used }, m = MIXTRAL) {
  const expert = 3 * m.dim * m.hidden;                             // a SwiGLU block has three matrices
  const attention = 2 * m.dim * m.dim + 2 * m.dim * m.kvDim;       // query, output, and smaller key, value
  const shared = m.layers * attention + 2 * m.vocab * m.dim;       // every token uses these
  return {
    total: shared + m.layers * expert * experts,
    active: shared + m.layers * expert * Math.min(used, experts),
  };
}
