// What are the papers writing about today? The feed keeps one article for each event, so nobody
// can count who else has the same one. But names come back: if five papers mention Cuba, Cuba is
// what the day is about.
const DULL = new Set(('monday tuesday wednesday thursday friday saturday sunday january february march april may june july august september october november december jan feb mar apr jun jul aug sept sep oct nov dec '
  + 'north south east west northern southern eastern western new san los las saint united states america american americans president ceo congress house senate white university institute college city county state national international world earth christmas eve year eastern pacific atlantic '
  + 'pro max ultra plus series season game games day bowl black red blue white green gold super grand royal prince princess king queen captain coach lady lord sir sen gov rep prime minister street park center valley city island bay lake fort '
  + 'alabama alaska arizona arkansas california colorado connecticut delaware florida georgia hawaii idaho illinois indiana iowa kansas kentucky louisiana maine maryland massachusetts michigan minnesota mississippi missouri montana nebraska nevada hampshire jersey mexico carolina dakota ohio oklahoma oregon pennsylvania rhode tennessee texas utah vermont virginia wisconsin wyoming '
  + 'james john michael david chris ben mike tom joe jack sam dan matt mark paul peter george william robert mary sarah emma anna kate '
  + 'aol fox cnn nbc cbs abc bbc npr espn yahoo wsj msn '
  + 'nfl nba mlb nhl mvp fda cdc nasa usa washington york times post news getty images reuters associated press the and but for with this that mr mrs dr she her his they').split(' '));
const WORD = /[A-Za-zÀ-ž][\wÀ-ž’'-]*/g;
const bare = (w) => w.replace(/['’]s?$/, '');
const key = (w) => bare(w).toLowerCase();
const big = (w) => /^[A-ZÀ-Ž]/.test(w);

// "Musk Reveals Long-Term Deal" says nothing about which word is a name.
const running = (t) => { const w = (t.match(WORD) || []).filter((x) => x.length > 3); return w.length > 2 && w.filter(big).length / w.length < 0.6; };

export const findSubjects = (articles) => {
  const seen = {}; // word: [with a capital, without]
  const after = {}; // word: { the name that follows it: how often }
  const read = (text) => (text || '').split(/(?<=[.!?:])\s+/).forEach((s) => {
    const w = s.match(WORD) || [];
    w.forEach((x, i) => {
      const k = key(x);
      if (i) { seen[k] ??= [0, 0]; seen[k][big(x) ? 0 : 1] += 1; }
      if (big(x)) { after[k] ??= {}; const n = w[i + 1] && big(w[i + 1]) && !DULL.has(key(w[i + 1])) && s.includes(`${x} ${w[i + 1]}`) ? bare(w[i + 1]) : ''; after[k][n] = (after[k][n] || 0) + 1; }
    });
  });
  articles.forEach((a) => { read(a.description); if (running(a.title || '')) read(a.title); });

  const isName = (k) => k.length > 2 && !DULL.has(k) && seen[k]?.[0] >= 2 && seen[k][0] / (seen[k][0] + seen[k][1]) > 0.8;
  // Cuban goes with Cuba
  const root = (k) => (k.endsWith('n') && isName(k.slice(0, -1)) ? k.slice(0, -1) : k);

  const label = {};
  const words = {};
  const owned = {}; // Alzheimer's is never just Alzheimer
  articles.forEach((a) => [a.title, a.description].forEach((t) => (t || '').match(WORD)?.forEach((x) => { if (big(x)) { const k = key(x); words[k] ??= bare(x); const o = owned[k] ??= [0, 0]; o[/['’]s$/.test(x) ? 0 : 1] += 1; } })));
  const nameOf = (k) => {
    if (k in label) return label[k];
    const next = Object.entries(after[k] || {});
    const all = next.reduce((n, [, c]) => n + c, 0);
    const [first, count] = next.filter(([n]) => n).sort((a, b) => b[1] - a[1])[0] || ['', 0];
    const named = next.filter(([n]) => n).reduce((n, [, c]) => n + c, 0);
    // A first name shared by different people is nobody.
    label[k] = count >= 2 && count / all >= 0.6 ? `${words[k]} ${first}` : named / all > 0.5 ? null : owned[k][0] > owned[k][1] * 4 ? `${words[k]}’s` : words[k];
    return label[k];
  };

  const papers = {};
  const names = (t) => [...new Set(((t || '').match(WORD) || []).filter(big).map(key).filter(isName).map(root))];
  // Harry Potter has to be called that, or Prince Harry is in it too.
  const about = (n, text) => { const l = nameOf(n); return l && (!l.includes(' ') || text.includes(l)); };
  articles.forEach((a) => { const t = `${a.title || ''}. ${a.description || ''}`; names(t).filter((n) => about(n, t)).forEach((n) => { (papers[n] ??= new Set()).add(a.source?.name); }); });

  // The subject of an article is the most written about name in its headline.
  return (title) => {
    const best = names(title).filter((n) => papers[n]?.size > 2 && about(n, title)).sort((a, b) => papers[b].size - papers[a].size)[0];
    return best ? { key: best, name: nameOf(best), papers: papers[best].size } : null;
  };
};
