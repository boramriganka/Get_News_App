import articleFn from '../../api/article.js';
import { runVercelFn } from '../lib/vercelShim';

export const loader = ({ request }) => runVercelFn(articleFn, request);
