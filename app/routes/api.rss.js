import rssFn from '../../api/rss.js';
import { runVercelFn } from '../lib/vercelShim';

// Resource route — serves /api/rss in the dev server and in the framework
// build. In production on Vercel the /api/rss.js serverless function is also
// picked up automatically, but this route makes it available in both modes.
export const loader = ({ request }) => runVercelFn(rssFn, request);
