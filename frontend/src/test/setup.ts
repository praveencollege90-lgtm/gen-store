import '@testing-library/jest-dom/vitest';
import { cleanup, configure } from '@testing-library/react';
import { afterEach, beforeEach } from 'vitest';

// Wait longer than the default second, for slow or busy computers.
configure({ asyncUtilTimeout: 5000 });

// Browser features jsdom doesn't have.
// New browsers return a promise from scrollTo.
window.scrollTo = (() => Promise.resolve()) as unknown as typeof window.scrollTo;
window.matchMedia = ((query: string) => ({
  matches: false,
  media: query,
  addEventListener() {},
  removeEventListener() {},
})) as unknown as typeof window.matchMedia;
beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  window.history.replaceState(null, '', '/');
});
afterEach(cleanup);
