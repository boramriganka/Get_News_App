// CRA auto-loads this before the test suite. react-router v7 relies on
// TextEncoder/TextDecoder and Web streams, which the (older) jsdom bundled with
// react-scripts does not expose globally. Polyfill them for the test env.
import { TextEncoder, TextDecoder } from 'util';
import '@testing-library/jest-dom';

if (typeof global.TextEncoder === 'undefined') global.TextEncoder = TextEncoder;
if (typeof global.TextDecoder === 'undefined') global.TextDecoder = TextDecoder;
