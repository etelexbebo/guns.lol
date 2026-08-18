import { afterEach, vi } from 'vitest';

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  document.body.innerHTML = '';
  localStorage.clear();
  delete globalThis.gsap;
  delete globalThis.cursorTrailEffect;
});
