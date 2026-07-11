import summarizeFn from '../../api/summarize.js';
import { runVercelFn } from '../lib/vercelShim';

export const loader = ({ request }) => runVercelFn(summarizeFn, request);
