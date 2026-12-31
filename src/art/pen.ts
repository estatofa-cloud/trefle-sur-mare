/** Petit crayon vectoriel : tout le jeu est dessiné avec ces quelques gestes. */
export const INK = '#4b2e1e';

export class Pen {
  /** Yeux fermés, pour la nuit. */
  asleep = false;
  constructor(public c: CanvasRenderingContext2D) {
    c.lineJoin = 'round';
    c.lineCap = 'round';
  }
  private paint(path: Path2D, fill: string | null, stroke: string | null, lw: number) {
    if (fill) { this.c.fillStyle = fill; this.c.fill(path); }
    if (stroke) { this.c.strokeStyle = stroke; this.c.lineWidth = lw; this.c.stroke(path); }
    return this;
  }
  circ(x: number, y: number, r: number, fill: string | null, stroke: string | null = INK, lw = 4) {
    return this.ell(x, y, r, r, fill, 0, stroke, lw);
  }
  ell(x: number, y: number, rx: number, ry: number, fill: string | null, rot = 0, stroke: string | null = INK, lw = 4) {
    const p = new Path2D();
    p.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
    return this.paint(p, fill, stroke, lw);
  }
  rr(x: number, y: number, w: number, h: number, r: number, fill: string | null, stroke: string | null = INK, lw = 4) {
    const k = Math.min(r, w / 2, h / 2), p = new Path2D();
    p.moveTo(x + k, y);
    p.arcTo(x + w, y, x + w, y + h, k);
    p.arcTo(x + w, y + h, x, y + h, k);
    p.arcTo(x, y + h, x, y, k);
    p.arcTo(x, y, x + w, y, k);
    p.closePath();
    return this.paint(p, fill, stroke, lw);
  }
  /** Chemin au format SVG. */
  p(d: string, fill: string | null, stroke: string | null = INK, lw = 4) {
    return this.paint(new Path2D(d), fill, stroke, lw);
  }
  line(d: string, color = INK, lw = 4) { return this.p(d, null, color, lw); }
  eye(x: number, y: number, r: number, dx = 0.25, dy = 0) {
    if (this.asleep) return this.lid(x, y, r);
    this.circ(x, y, r, '#fff', INK, Math.max(2, r * 0.25));
    this.circ(x + r * dx, y + r * dy, r * 0.55, '#2b1a12', null);
    return this.circ(x + r * dx + r * 0.2, y + r * dy - r * 0.2, r * 0.2, '#fff', null);
  }
  /** Œil simple, tout rond, avec un reflet. */
  dot(x: number, y: number, r: number) {
    if (this.asleep) return this.lid(x, y, r * 1.2);
    this.ell(x, y, r * 0.85, r, '#2b1a12', 0, null);
    return this.circ(x + r * 0.25, y - r * 0.35, r * 0.32, '#fff', null);
  }
  private lid(x: number, y: number, r: number) { return this.line(`M${x - r} ${y} Q${x} ${y + r * 1.1} ${x + r} ${y}`, INK, Math.max(3.5, r * 0.35)); }
  smile(x: number, y: number, w: number, lw = 3.5) {
    return this.line(`M${x - w} ${y} Q${x} ${y + w * 1.1} ${x + w} ${y}`, INK, lw);
  }
  at(x: number, y: number, s: number, fn: () => void, rot = 0) {
    this.c.save();
    this.c.translate(x, y);
    this.c.rotate(rot);
    this.c.scale(s, s);
    fn();
    this.c.restore();
    return this;
  }
  text(s: string, x: number, y: number, size: number, fill = INK) {
    this.c.font = `600 ${size}px Fredoka, sans-serif`;
    this.c.textAlign = 'center';
    this.c.textBaseline = 'middle';
    this.c.fillStyle = fill;
    this.c.fillText(s, x, y);
    return this;
  }
}

/** Générateur pseudo-aléatoire fixe : le décor est identique à chaque ouverture. */
export function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}
