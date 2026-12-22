"use client";
import { Minus, Plus, RotateCcw } from "lucide-react";
import { type PointerEvent as RPointerEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ScanGraph } from "@/engine/scan";

interface P {
  x: number;
  y: number;
}
/** Spring layout: linked files pull together, all files push apart, folders drift into groups. Same input, same picture. */
function layout(g: ScanGraph): P[] {
  const n = g.nodes.length;
  const pts = g.nodes.map((_, i) => {
    const a = i * 2.39996; // golden angle: an even start without randomness
    const r = 14 * Math.sqrt(i + 1);
    return { x: Math.cos(a) * r, y: Math.sin(a) * r, vx: 0, vy: 0 };
  });
  const groups = new Map<string, number[]>();
  g.nodes.forEach((x, i) => groups.set(x.group, [...(groups.get(x.group) ?? []), i]));
  const steps = 320;
  for (let s = 0; s < steps; s++) {
    const heat = 1 - s / steps;
    for (let i = 0; i < n; i++)
      for (let j = i + 1; j < n; j++) {
        const dx = pts[i].x - pts[j].x || 0.01;
        const dy = pts[i].y - pts[j].y || 0.01;
        const d2 = Math.max(60, dx * dx + dy * dy);
        const f = 900 / d2;
        const d = Math.sqrt(d2);
        pts[i].vx += (dx / d) * f; pts[i].vy += (dy / d) * f;
        pts[j].vx -= (dx / d) * f; pts[j].vy -= (dy / d) * f;
      }
    for (const [a, b] of g.edges) {
      const dx = pts[b].x - pts[a].x;
      const dy = pts[b].y - pts[a].y;
      const d = Math.hypot(dx, dy) || 1;
      const f = ((d - 46) / d) * 0.035;
      pts[a].vx += dx * f; pts[a].vy += dy * f;
      pts[b].vx -= dx * f; pts[b].vy -= dy * f;
    }
    for (const members of groups.values()) {
      const cx = members.reduce((t, i) => t + pts[i].x, 0) / members.length;
      const cy = members.reduce((t, i) => t + pts[i].y, 0) / members.length;
      for (const i of members) { pts[i].vx += (cx - pts[i].x) * 0.012; pts[i].vy += (cy - pts[i].y) * 0.012; }
    }
    for (const p of pts) {
      p.vx -= p.x * 0.004; p.vy -= p.y * 0.004;
      const cap = 14 * heat + 1;
      const v = Math.hypot(p.vx, p.vy);
      if (v > cap) { p.vx *= cap / v; p.vy *= cap / v; }
      p.x += p.vx; p.y += p.vy;
      p.vx *= 0.72; p.vy *= 0.72;
    }
  }
  return pts;
}

const H = 520;

export function GraphCanvas({ graph, cycles }: { graph: ScanGraph; cycles: string[][] }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [width, setWidth] = useState(0);
  const [view, setView] = useState<{ x: number; y: number; k: number } | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [folder, setFolder] = useState("");
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);

  const pts = useMemo(() => layout(graph), [graph]);
  const radius = useMemo(() => {
    const top = Math.max(...graph.nodes.map((n) => n.rank), 1e-9);
    return graph.nodes.map((n) => 3.5 + 11 * Math.sqrt(n.rank / top));
  }, [graph]);
  const cyclic = useMemo(() => new Set(cycles.flat()), [cycles]);
  const importedBy = useMemo(() => {
    const m = graph.nodes.map(() => [] as number[]);
    for (const [a, b] of graph.edges) m[b].push(a);
    return m;
  }, [graph]);
  const folders = useMemo(() => {
    const c = new Map<string, number>();
    for (const n of graph.nodes) c.set(n.group, (c.get(n.group) ?? 0) + 1);
    return [...c].sort((a, b) => b[1] - a[1]);
  }, [graph]);

  /** Everything that could break if the selected file changes, with its distance. */
  const reach = useMemo(() => {
    const seen = new Map<number, number>();
    if (selected === null) return seen;
    let front = [selected];
    seen.set(selected, 0);
    for (let d = 1; front.length && d < 20; d++) {
      const next: number[] = [];
      for (const i of front) for (const j of importedBy[i]) if (!seen.has(j)) (seen.set(j, d), next.push(j));
      front = next;
    }
    return seen;
  }, [selected, importedBy]);

  const fit = useCallback(() => {
    if (!width || !pts.length) return;
    const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const k = Math.min(2.2, (width - 60) / (x1 - x0 || 1), (H - 60) / (y1 - y0 || 1));
    setView({ k, x: width / 2 - ((x0 + x1) / 2) * k, y: H / 2 - ((y0 + y1) / 2) * k });
  }, [pts, width]);
  useEffect(fit, [fit]);
  useEffect(() => {
    const el = canvas.current!.parentElement!;
    const seen = new ResizeObserver(() => setWidth(el.clientWidth));
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  const [theme, setTheme] = useState("");
  useEffect(() => {
    const read = () => setTheme(document.documentElement.dataset.theme ?? "");
    read();
    const seen = new MutationObserver(read);
    seen.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => seen.disconnect();
  }, []);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx || !view || !width) return;
    const dpr = window.devicePixelRatio || 1;
    el.width = width * dpr;
    el.height = H * dpr;
    const css = getComputedStyle(document.documentElement);
    const c = (n: string) => css.getPropertyValue(`--${n}`).trim();
    const [accent, mid, line, hi, surface, medium] = [c("accent"), c("mid"), c("line-strong"), c("hi"), c("surface"), c("medium")];
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, H);
    const at = (i: number) => [pts[i].x * view.k + view.x, pts[i].y * view.k + view.y] as const;
    const lit = (i: number) => (selected !== null ? reach.has(i) : !folder || graph.nodes[i].group === folder);
    for (const [a, b] of graph.edges) {
      const on = selected !== null ? reach.has(a) && reach.has(b) : !folder || (lit(a) && lit(b));
      const near = hover !== null && (a === hover || b === hover);
      ctx.strokeStyle = near || (selected !== null && on) ? accent : line;
      ctx.globalAlpha = near ? 0.9 : on ? 0.55 : 0.12;
      ctx.lineWidth = near ? 1.4 : 0.8;
      ctx.beginPath();
      ctx.moveTo(...at(a));
      ctx.lineTo(...at(b));
      ctx.stroke();
    }
    graph.nodes.forEach((n, i) => {
      const [x, y] = at(i);
      const r = radius[i] * Math.min(1.3, Math.max(0.7, view.k));
      ctx.globalAlpha = lit(i) ? 1 : 0.18;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = i === selected || i === hover || (selected !== null && reach.has(i)) ? accent : mid;
      ctx.fill();
      ctx.lineWidth = cyclic.has(n.path) ? 2.5 : 1.5;
      ctx.strokeStyle = cyclic.has(n.path) ? medium : surface;
      ctx.stroke();
    });
    // Name the most depended-on files, skipping any label that would sit on another.
    ctx.globalAlpha = 1;
    ctx.font = `500 12px ${getComputedStyle(document.body).fontFamily}`;
    ctx.textAlign = "center";
    const boxes: [number, number, number, number][] = [];
    const want = [...new Set([...(hover !== null ? [hover] : []), ...(selected !== null ? [selected] : []), ...graph.nodes.map((_, i) => i).filter(lit).slice(0, 14)])];
    for (const i of want) {
      const name = graph.nodes[i].path.split("/").slice(/\/(index|mod|__init__|route|page)\.\w+$/.test(graph.nodes[i].path) ? -2 : -1).join("/");
      const [x, y] = at(i);
      const w = ctx.measureText(name).width;
      const top = y - radius[i] - 18;
      const box: [number, number, number, number] = [x - w / 2 - 4, top, x + w / 2 + 4, top + 16];
      if (i !== hover && i !== selected && boxes.some((b) => box[0] < b[2] && box[2] > b[0] && box[1] < b[3] && box[3] > b[1])) continue;
      boxes.push(box);
      ctx.fillStyle = surface;
      ctx.globalAlpha = 0.85;
      ctx.fillRect(box[0], box[1], w + 8, 16);
      ctx.globalAlpha = 1;
      ctx.fillStyle = hi;
      ctx.fillText(name, x, top + 12);
    }
  }, [view, width, hover, selected, reach, folder, graph, pts, radius, cyclic, theme]);

  const hit = (e: RPointerEvent) => {
    if (!view) return null;
    const box = canvas.current!.getBoundingClientRect();
    const [mx, my] = [e.clientX - box.left, e.clientY - box.top];
    let best: number | null = null;
    let dist = Infinity;
    pts.forEach((p, i) => {
      const d = Math.hypot(p.x * view.k + view.x - mx, p.y * view.k + view.y - my);
      if (d < radius[i] + 7 && d < dist) (best = i), (dist = d);
    });
    return best;
  };
  const zoom = (by: number) => setView((v) => v && { k: v.k * by, x: width / 2 - (width / 2 - v.x) * by, y: H / 2 - (H / 2 - v.y) * by });

  if (!graph.nodes.length) return <p className="card px-5 py-8 text-center">No imports between files were found, so there is no graph to draw.</p>;
  const shown = selected ?? hover;
  const node = shown !== null ? graph.nodes[shown] : null;
  return (
    <div className="card overflow-hidden">
      <div className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-2.5">
        <select aria-label="Find a file" value={selected ?? ""} onChange={(e) => setSelected(e.target.value === "" ? null : +e.target.value)} className="field w-auto min-w-0 max-w-full flex-1 sm:max-w-xs">
          <option value="">Pick a file to see what it can break</option>
          {graph.nodes.map((n, i) => ({ n, i })).sort((a, b) => a.n.path.localeCompare(b.n.path)).map(({ n, i }) => (
            <option key={n.path} value={i}>{n.path}</option>
          ))}
        </select>
        <select aria-label="Highlight a folder" value={folder} onChange={(e) => (setFolder(e.target.value), setSelected(null))} className="field w-auto max-w-[180px]">
          <option value="">All folders</option>
          {folders.map(([f, n]) => <option key={f} value={f}>{f} ({n})</option>)}
        </select>
        <div className="ml-auto flex">
          {([[Plus, "Zoom in", () => zoom(1.3)], [Minus, "Zoom out", () => zoom(1 / 1.3)], [RotateCcw, "Reset the view", () => (setSelected(null), setFolder(""), fit())]] as const).map(([Icon, label, run]) => (
            <button key={label} type="button" onClick={run} aria-label={label} title={label} className="grid size-10 place-items-center rounded-lg hover:bg-raised hover:text-hi">
              <Icon className="size-4" aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>
      <div className="relative">
        <canvas
          ref={canvas}
          style={{ height: H, width: "100%", cursor: hover !== null ? "pointer" : "grab", touchAction: "pan-y" }}
          role="img"
          aria-label={`Import graph of ${graph.nodes.length} files and ${graph.edges.length} links. Use the file menu above to explore it without a mouse.`}
          onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY, moved: false }; e.currentTarget.setPointerCapture(e.pointerId); }}
          onPointerMove={(e) => {
            const d = drag.current;
            if (!d) return setHover(hit(e));
            const [dx, dy] = [e.clientX - d.x, e.clientY - d.y];
            if (!d.moved && Math.hypot(dx, dy) < 4) return;
            drag.current = { x: e.clientX, y: e.clientY, moved: true };
            setView((v) => v && { ...v, x: v.x + dx, y: v.y + dy });
          }}
          onPointerUp={(e) => { if (drag.current && !drag.current.moved) setSelected(hit(e)); drag.current = null; }}
          onPointerCancel={() => (drag.current = null)}
          onPointerLeave={() => setHover(null)}
        />
      </div>
      <div className="min-h-[68px] border-t border-line px-4 py-3 text-sm" aria-live="polite">
        {node ? (
          <>
            <p className="break-all font-mono text-[12.5px] font-medium text-hi">{node.path}</p>
            <p className="mt-0.5">
              {node.lines.toLocaleString("en")} lines, imports {node.imports}, imported by {node.dependents}.
              {selected !== null && <span className="text-hi"> {reach.size > 1 ? `A change here can reach ${reach.size - 1} of the files drawn, directly or through others.` : "No file drawn here depends on it."}</span>}
            </p>
          </>
        ) : (
          <p>
            Larger dots are files that more of the code rests on. {cyclic.size > 0 && <><span className="mx-0.5 inline-block size-3 rounded-full border-2 border-medium bg-mid align-[-1px]" /> marks a file in an import cycle. </>}
            {graph.totalNodes > graph.nodes.length && `Showing the ${graph.nodes.length} most central of ${graph.totalNodes.toLocaleString("en")} files.`}
          </p>
        )}
      </div>
    </div>
  );
}
