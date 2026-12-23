// When does the first pixel appear? A simplified page load: one stylesheet and
// one script in the head, no bandwidth contention, times in milliseconds.
// The ordering rules are the ones in the HTML spec.

const HEAD_AT = 20;      // the parser reaches the stylesheet and the script
const PARSE_BODY = 160;  // parsing work left after the head
const FIRST_CHUNK = 40;  // enough body to have something worth painting
const RUN = 120;         // executing the script
const PAINT = 20;

export function loadPage({ script = 'plain', css = 'external', cssTime = 180, scriptTime = 260 }) {
  const cssReady = css === 'inline' ? HEAD_AT : HEAD_AT + cssTime;
  const scriptReady = HEAD_AT + scriptTime;
  const lanes = { css: css === 'inline' ? [] : [[HEAD_AT, cssReady]], download: [[HEAD_AT, scriptReady]], parse: [[0, HEAD_AT]], run: [] };
  let painted; // earliest moment there is content and style
  let parsed;

  if (script === 'plain') {
    // The parser stops dead. The script also waits for the stylesheet above it.
    const start = Math.max(scriptReady, cssReady);
    lanes.run.push([start, start + RUN]);
    parsed = start + RUN + PARSE_BODY;
    lanes.parse.push([start + RUN, parsed]);
    painted = start + RUN + FIRST_CHUNK;
  } else if (script === 'defer') {
    parsed = HEAD_AT + PARSE_BODY;
    lanes.parse.push([HEAD_AT, parsed]);
    const start = Math.max(parsed, scriptReady, cssReady);
    lanes.run.push([start, start + RUN]);
    painted = Math.max(cssReady, HEAD_AT + FIRST_CHUNK);
  } else {
    // async: runs the moment it arrives, interrupting the parser if need be.
    const uninterrupted = HEAD_AT + PARSE_BODY;
    lanes.run.push([scriptReady, scriptReady + RUN]);
    if (scriptReady < uninterrupted) {
      parsed = uninterrupted + RUN;
      lanes.parse.push([HEAD_AT, scriptReady], [scriptReady + RUN, parsed]);
    } else {
      parsed = uninterrupted;
      lanes.parse.push([HEAD_AT, parsed]);
    }
    painted = Math.max(cssReady, HEAD_AT + FIRST_CHUNK);
    // the first chunk may itself have been pushed back by the script
    if (scriptReady < HEAD_AT + FIRST_CHUNK) painted = Math.max(painted, HEAD_AT + FIRST_CHUNK + RUN);
  }

  // One main thread: a paint cannot start while the script is running.
  const [runStart, runEnd] = lanes.run[0];
  if (painted + PAINT > runStart && painted < runEnd) painted = runEnd;
  const firstPaint = painted + PAINT;
  lanes.paint = [[painted, firstPaint]];
  return { lanes, firstPaint, parsed, end: Math.max(firstPaint, parsed, runEnd) };
}
