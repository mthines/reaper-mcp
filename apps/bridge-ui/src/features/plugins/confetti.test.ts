// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { celebrate } from './confetti.js';

HTMLCanvasElement.prototype.getContext = () => null;

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.innerHTML = '';
});

describe('celebrate', () => {
  it('draws nothing when the viewer asked for reduced motion', () => {
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: query.includes('prefers-reduced-motion'), media: query }));
    expect(celebrate()).toBe(false);
    expect(document.querySelector('canvas')).toBeNull();
  });

  it('puts one canvas over the page otherwise, and takes it away when it is done', async () => {
    vi.useFakeTimers();
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: false, media: query }));
    expect(celebrate()).toBe(true);
    expect(document.querySelectorAll('canvas')).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(5000);
    expect(document.querySelector('canvas')).toBeNull();
    vi.useRealTimers();
  });
});
