"use client";
import { useRef, useState } from "react";

type Stroke = { c: string; w: number; p: number[] };
const colors = ["#1c1917", "#ef4444", "#3b82f6", "#22c55e"];
const sizes = [4, 8, 14, 24];
const WIDTH = 1000;
const HEIGHT = 1400;

const points = (p: number[]) => (p.length === 2 ? [...p, ...p] : p).join(" ");

export function DrawEditor({ strokes: saved, onChange }: { strokes: string; onChange: (strokes: string) => void }) {
  const [strokes, setStrokes] = useState<Stroke[]>(() => (saved ? JSON.parse(saved) : []));
  const [history, setHistory] = useState<Stroke[][]>([]);
  const [color, setColor] = useState(colors[0]);
  const [size, setSize] = useState(sizes[1]);
  const [eraser, setEraser] = useState(false);
  const drawing = useRef<number | null>(null);

  const commit = (next: Stroke[]) => {
    setStrokes(next);
    onChange(JSON.stringify(next));
  };
  const point = (e: React.PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    return [Math.round(((e.clientX - box.left) / box.width) * WIDTH), Math.round(((e.clientY - box.top) / box.height) * HEIGHT)];
  };
  // The eraser removes whole strokes it touches.
  const erase = ([x, y]: number[]) => {
    const next = strokes.filter((s) => !s.p.some((v, i) => i % 2 === 0 && Math.hypot(v - x, s.p[i + 1] - y) < 25 + s.w / 2));
    if (next.length !== strokes.length) commit(next);
  };

  function down(e: React.PointerEvent<SVGSVGElement>) {
    if (drawing.current !== null) return; // ignore a second finger
    drawing.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    setHistory((h) => [...h.slice(-50), strokes]);
    if (eraser) erase(point(e));
    else commit([...strokes, { c: color, w: size, p: point(e) }]);
  }
  function move(e: React.PointerEvent<SVGSVGElement>) {
    if (drawing.current !== e.pointerId) return;
    const next = point(e);
    if (eraser) return erase(next);
    const last = strokes[strokes.length - 1];
    const [x, y] = last.p.slice(-2);
    if (Math.hypot(next[0] - x, next[1] - y) < 4) return;
    commit([...strokes.slice(0, -1), { ...last, p: [...last.p, ...next] }]);
  }
  const up = (e: React.PointerEvent) => { if (drawing.current === e.pointerId) drawing.current = null; };

  const toggle = (active: boolean) => `rounded-lg px-3 py-1.5 text-sm font-semibold ${active ? "bg-ink text-paper" : "text-muted"}`;

  return (
    <>
      <div className="mb-3 flex flex-wrap items-center gap-2 border-b border-line pb-3">
        {colors.map((c) => (
          <button key={c} type="button" aria-label={`Colour ${c}`} aria-pressed={!eraser && color === c} onClick={() => { setColor(c); setEraser(false); }}
            style={{ background: c }} className={`size-7 rounded-full ${!eraser && color === c ? "ring-2 ring-coral ring-offset-2" : ""}`} />
        ))}
        {sizes.map((s) => (
          <button key={s} type="button" aria-label={`Size ${s}`} aria-pressed={size === s} onClick={() => setSize(s)}
            className={`flex size-8 items-center justify-center rounded-lg ${size === s ? "bg-line" : ""}`}>
            <span className="rounded-full bg-ink" style={{ width: s / 2 + 2, height: s / 2 + 2 }} />
          </button>
        ))}
        <button type="button" className={toggle(!eraser)} onClick={() => setEraser(false)}>Pen</button>
        <button type="button" className={toggle(eraser)} onClick={() => setEraser(true)}>Eraser</button>
        <button type="button" className={toggle(false)} disabled={!history.length}
          onClick={() => { commit(history[history.length - 1]); setHistory(history.slice(0, -1)); }}>Undo</button>
        <button type="button" className={toggle(false)} onClick={() => { setHistory([...history, strokes]); commit([]); }}>Clear</button>
      </div>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label="Drawing area" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        className="w-full touch-none rounded-2xl border border-line bg-white">
        {strokes.map((s, i) => (
          <polyline key={i} points={points(s.p)} fill="none" stroke={s.c} strokeWidth={s.w} strokeLinecap="round" strokeLinejoin="round" />
        ))}
      </svg>
    </>
  );
}
