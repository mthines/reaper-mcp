const COLORS = ['#7cc4ff', '#c4a5ff', '#5eead4', '#f9a8d4', '#fcd34d', '#a3e635'];
const LIFETIME_MS = 3500;

interface Piece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  turn: number;
  color: string;
  age: number;
}

/**
 * A short burst of confetti over the page: cannons from both sides and one from the middle.
 * Nothing under reduced motion. Returns whether it started; the canvas removes itself.
 */
export function celebrate(): boolean {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:50';
  const ratio = window.devicePixelRatio || 1;
  canvas.width = window.innerWidth * ratio;
  canvas.height = window.innerHeight * ratio;
  document.body.append(canvas);

  let ctx: CanvasRenderingContext2D | null = null;
  try {
    ctx = canvas.getContext('2d');
  } catch {
    // no canvas (a test DOM): nothing to draw, the canvas still leaves on time
  }
  const pieces: Piece[] = [];
  const burst = (x: number, y: number, count: number, angle: number, spread: number, speed: number) => {
    for (let i = 0; i < count; i++) {
      const a = ((angle + (Math.random() - 0.5) * spread) * Math.PI) / 180;
      const v = speed * (0.5 + Math.random());
      pieces.push({ x, y, vx: Math.cos(a) * v, vy: -Math.sin(a) * v, size: 4 + Math.random() * 6, turn: Math.random() * 6, color: COLORS[i % COLORS.length], age: 0 });
    }
  };
  const { innerWidth: w, innerHeight: h } = window;
  burst(0, h * 0.6, 90, 60, 70, 16);
  burst(w, h * 0.6, 90, 120, 70, 16);
  const centre = setTimeout(() => burst(w / 2, h * 0.35, 120, 90, 140, 14), 180);

  let frame = 0;
  const draw = () => {
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const p of pieces) {
      p.age++;
      p.vy += 0.35;
      p.vx *= 0.99;
      p.x += p.vx;
      p.y += p.vy;
      p.turn += 0.2;
      ctx.save();
      ctx.translate(p.x * ratio, p.y * ratio);
      ctx.rotate(p.turn);
      ctx.globalAlpha = Math.max(0, 1 - p.age / 150);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.6);
      ctx.restore();
    }
    frame = requestAnimationFrame(draw);
  };
  frame = requestAnimationFrame(draw);
  setTimeout(() => {
    clearTimeout(centre);
    cancelAnimationFrame(frame);
    canvas.remove();
  }, LIFETIME_MS);
  return true;
}
