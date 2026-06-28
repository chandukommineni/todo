import '@testing-library/jest-dom/vitest';
import { beforeEach } from 'vitest';

// The app now rehydrates from localStorage on mount (slice 5.5). Clear it before
// every test so each starts from a known-empty state with no cross-test bleed.
beforeEach(() => {
  localStorage.clear();
});
