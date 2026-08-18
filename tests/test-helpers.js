import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { vi } from 'vitest';

const indexHtml = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8');
const bodyMarkup = indexHtml.match(/<body[^>]*>([\s\S]*?)<\/body>/i)[1]
  .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');

export async function loadScript({
  touch = false,
  storage = {},
  omit = [],
  rejectPlay = false
} = {}) {
  vi.useFakeTimers();
  document.body.innerHTML = bodyMarkup;
  localStorage.clear();
  Object.entries(storage).forEach(([key, value]) => {
    localStorage.setItem(key, value);
  });
  omit.forEach((id) => document.getElementById(id)?.remove());

  window.matchMedia = vi.fn((query) => ({
    matches: touch && query === '(pointer: coarse)',
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn()
  }));

  const play = vi
    .spyOn(window.HTMLMediaElement.prototype, 'play')
    .mockImplementation(() => (
      rejectPlay
        ? Promise.reject(new Error('jsdom playback rejected'))
        : Promise.resolve()
    ));
  const pause = vi
    .spyOn(window.HTMLMediaElement.prototype, 'pause')
    .mockImplementation(() => {});

  const calls = [];
  const record = (method, target, fromVars, vars) => {
    const call = { method, target, fromVars, vars };
    calls.push(call);
    return call;
  };
  const gsap = {
    calls,
    fromTo: vi.fn((target, fromVars, vars) => (
      record('fromTo', target, fromVars, vars)
    )),
    to: vi.fn((target, vars) => record('to', target, null, vars)),
    complete(callOrIndex = -1) {
      const call = typeof callOrIndex === 'number'
        ? calls.at(callOrIndex)
        : callOrIndex;
      call?.vars?.onComplete?.();
      return call;
    },
    start(callOrIndex = -1) {
      const call = typeof callOrIndex === 'number'
        ? calls.at(callOrIndex)
        : callOrIndex;
      call?.vars?.onStart?.();
      return call;
    }
  };
  const cursorTrailEffect = vi.fn(function CursorTrailEffect(options) {
    this.options = options;
  });
  globalThis.gsap = gsap;
  globalThis.cursorTrailEffect = cursorTrailEffect;

  vi.resetModules();
  await import('../script.js');

  return { gsap, cursorTrailEffect, play, pause };
}

export function dispatchTouch(target, type, clientX = 0, clientY = 0) {
  const event = new Event(type, { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'touches', {
    value: type === 'touchend' ? [] : [{ clientX, clientY }]
  });
  target.dispatchEvent(event);
  return event;
}
