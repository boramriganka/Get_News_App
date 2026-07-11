import newsFn from '../../api/news.js';
import { runVercelFn } from '../lib/vercelShim';

// Resource route — reuses the existing /api/news proxy logic.
export const loader = ({ request }) => runVercelFn(newsFn, request);
export const action = ({ request }) => runVercelFn(newsFn, request);
