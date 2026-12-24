"use client";

import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { EssIcon } from "./ess-icons";

// Map outlines live in /public/ess/*.json and load only when a map view is opened.
export const ESS_MAP_URLS = { india: "/ess/india-map.json", world: "/ess/world-map.json" };

const RAD = Math.PI / 180;

// projections matching the pre-built outlines
export const mercator = (geo) => (lat, lon) => [
    geo.tx + geo.k * lon * RAD,
    geo.ty - geo.k * Math.log(Math.tan(Math.PI / 4 + (lat * RAD) / 2)),
];
export const naturalEarth = (geo) => (lat, lon) => {
    const l = lon * RAD;
    const p = lat * RAD;
    const p2 = p * p;
    const p4 = p2 * p2;
    const x = l * (0.8707 - 0.131979 * p2 + p4 * (-0.013791 + p4 * (0.003971 * p2 - 0.001529 * p4)));
    const y = p * (1.007226 + p2 * (0.015085 + p4 * (-0.044475 + 0.028874 * p2 - 0.005916 * p4)));
    return [geo.tx + geo.k * x, geo.ty - geo.k * y];
};

const mapCache = {};
export const useMapData = (url, enabled) => {
    const [data, setData] = useState(mapCache[url]?.data || null);
    useEffect(() => {
        if (!enabled || data) return;
        if (!mapCache[url]) {
            mapCache[url] = {
                promise: fetch(url)
                    .then((r) => r.json())
                    .then((d) => (mapCache[url].data = d)),
            };
        }
        let alive = true;
        mapCache[url].promise.then((d) => alive && setData(d)).catch(() => {});
        return () => {
            alive = false;
        };
    }, [url, enabled, data]);
    return data;
};

// true once the element has been on screen (views stay hidden until opened)
export const useSeen = (ref) => {
    const [seen, setSeen] = useState(false);
    useEffect(() => {
        if (seen || !ref.current) return;
        const io = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                setSeen(true);
                io.disconnect();
            }
        });
        io.observe(ref.current);
        return () => io.disconnect();
    }, [seen, ref]);
    return seen;
};

// group points closer than minPx on screen
export const clusterPoints = (points, u, minPx = 26) => {
    const out = [];
    points.forEach((p) => {
        const c = out.find((c) => Math.hypot(c.x - p.x, c.y - p.y) * u < minPx);
        if (c) {
            c.items.push(p);
            c.x = c.items.reduce((s, i) => s + i.x, 0) / c.items.length;
            c.y = c.items.reduce((s, i) => s + i.y, 0) / c.items.length;
        } else out.push({ x: p.x, y: p.y, items: [p] });
    });
    return out;
};

// place labels right/left/above/below a point without overlapping.
// spread: when none of those fit (dots very close together), stack the label further out
// to the right or left and join it to its dot with a thin line, so every dot keeps its name.
export const placeLabels = (items, u, fsPx, occupied = [], spread = false) => {
    const boxes = [...occupied];
    const hit = ({ x, y, w, h }) => boxes.some((o) => x < o.x + o.w && x + w > o.x && y < o.y + o.h && y + h > o.y);
    const size = (it) => ({ w: (it.label.length * fsPx * 0.58 + 16) / u, h: (fsPx + 10) / u, gap: 10 / u });
    const near = (it) => {
        const { w, h, gap } = size(it);
        return [
            [it.x + gap, it.y - h / 2],
            [it.x - gap - w, it.y - h / 2],
            [it.x - w / 2, it.y - gap - h],
            [it.x - w / 2, it.y + gap],
        ];
    };
    const take = (b) => (hit(b) ? null : (boxes.push(b), b));
    // pass 1: every label right beside its dot where it fits
    const out = items.map((it) => {
        const { w, h } = size(it);
        for (const [x, y] of near(it)) {
            const b = take({ x, y, w, h });
            if (b) return { ...it, box: b };
        }
        return { ...it, box: null };
    });
    // pass 2 (spread): the rest stack further out, joined to their dot by a line
    return out.map((it) => {
        if (it.box) return it;
        const { w, h, gap } = size(it);
        if (spread) {
            for (let k = 0; k <= 8; k++) {
                for (const dy of k ? [-k, k] : [0]) {
                    const y = it.y - h / 2 + dy * (h + 4 / u);
                    for (const x of [it.x + gap * 5, it.x - gap * 5 - w]) {
                        const b = take({ x, y, w, h, lead: [it.x, it.y] });
                        if (b) return { ...it, box: b };
                    }
                }
            }
        }
        const [x, y] = near(it)[0];
        return { ...it, box: it.force ? { x, y, w, h } : null };
    });
};

export const MapLabel = ({ box, text, u, fsPx = 12 }) =>
    box ? (
        <g className="ess_lab">
            {box.lead && (
                <line
                    x1={box.lead[0]}
                    y1={box.lead[1]}
                    x2={box.x < box.lead[0] ? box.x + box.w : box.x}
                    y2={box.y + box.h / 2}
                />
            )}
            <rect x={box.x} y={box.y} width={box.w} height={box.h} rx={box.h / 2} />
            <text x={box.x + 8 / u} y={box.y + box.h / 2} fontSize={fsPx / u}>
                {text}
            </text>
        </g>
    ) : null;

// Zoomable, draggable SVG map. `base` is the outline markup (string, rendered once);
// `overlay(mv)` returns pins etc. for the current zoom (mv.unit = screen px per map unit).
// Elements with data-tip (and optional data-tip-sub) show a tooltip on hover.
export const EssMap = forwardRef(function EssMap(
    { W, H, base, maxZ = 10, hint = "", overlay, onClick, label = "Map" },
    ref
) {
    const hostRef = useRef(null);
    const svgRef = useRef(null);
    const view = useRef({ cx: W / 2, cy: H / 2, z: 1, vw: W, vh: H });
    const raf = useRef(0);
    const [, setTick] = useState(0);
    const [tip, setTip] = useState(null);

    const dims = useCallback(() => {
        const r = hostRef.current?.getBoundingClientRect();
        const A = r && r.width > 10 && r.height > 10 ? r.width / r.height : W / H;
        return W / H > A ? { bw: W, bh: W / A } : { bw: H * A, bh: H };
    }, [W, H]);

    const unit = useCallback(() => {
        const w = svgRef.current?.getBoundingClientRect().width || 0;
        return w / (view.current.vw || W) || 1;
    }, [W]);

    const apply = useCallback(() => {
        const v = view.current;
        v.z = Math.min(maxZ, Math.max(1, v.z));
        const { bw, bh } = dims();
        const vw = bw / v.z;
        const vh = bh / v.z;
        v.cx = vw >= W ? W / 2 : Math.min(W - vw / 2, Math.max(vw / 2, v.cx));
        v.cy = vh >= H ? H / 2 : Math.min(H - vh / 2, Math.max(vh / 2, v.cy));
        v.vw = vw;
        v.vh = vh;
        svgRef.current?.setAttribute(
            "viewBox",
            `${(v.cx - vw / 2).toFixed(2)} ${(v.cy - vh / 2).toFixed(2)} ${vw.toFixed(2)} ${vh.toFixed(2)}`
        );
        setTick((t) => t + 1);
    }, [W, H, maxZ, dims]);

    const pt = (e) => {
        const r = svgRef.current.getBoundingClientRect();
        const { cx, cy, vw, vh } = view.current;
        return [cx - vw / 2 + ((e.clientX - r.left) / r.width) * vw, cy - vh / 2 + ((e.clientY - r.top) / r.height) * vh];
    };

    const zoomAt = (p, f) => {
        const v = view.current;
        const nz = Math.min(maxZ, Math.max(1, v.z * f));
        v.cx = p[0] - ((p[0] - v.cx) * v.z) / nz;
        v.cy = p[1] - ((p[1] - v.cy) * v.z) / nz;
        v.z = nz;
        apply();
    };

    const animateTo = useCallback(
        (cx, cy, z, dur = 650) => {
            cancelAnimationFrame(raf.current);
            const v = view.current;
            const from = { cx: v.cx, cy: v.cy, z: v.z };
            z = Math.min(maxZ, Math.max(1, z));
            if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
                Object.assign(v, { cx, cy, z });
                apply();
                return;
            }
            const t0 = performance.now();
            const step = (now) => {
                const k = Math.min(1, (now - t0) / dur);
                const e = 1 - Math.pow(1 - k, 3);
                v.z = from.z * Math.pow(z / from.z, e);
                v.cx = from.cx + (cx - from.cx) * e;
                v.cy = from.cy + (cy - from.cy) * e;
                apply();
                if (k < 1) raf.current = requestAnimationFrame(step);
            };
            raf.current = requestAnimationFrame(step);
        },
        [apply, maxZ]
    );

    const fit = useCallback(
        (b, pad = 1.35, zMax = 6) => {
            const { bw, bh } = dims();
            const z = Math.min(bw / (b.width * pad || 1), bh / (b.height * pad || 1), zMax);
            animateTo(b.x + b.width / 2, b.y + b.height / 2, z);
        },
        [dims, animateTo]
    );

    useImperativeHandle(ref, () => ({ animateTo, fit, unit, svg: () => svgRef.current, z: () => view.current.z, W, H }), [
        animateTo,
        fit,
        unit,
        W,
        H,
    ]);

    // size changes (including the view being opened) re-fit the map
    useEffect(() => {
        apply();
        const ro = new ResizeObserver(() => apply());
        ro.observe(hostRef.current);
        return () => {
            ro.disconnect();
            cancelAnimationFrame(raf.current);
        };
    }, [apply]);

    // wheel zoom needs a non-passive listener
    useEffect(() => {
        const svg = svgRef.current;
        const onWheel = (e) => {
            e.preventDefault();
            zoomAt(pt(e), e.deltaY < 0 ? 1.2 : 1 / 1.2);
        };
        svg.addEventListener("wheel", onWheel, { passive: false });
        return () => svg.removeEventListener("wheel", onWheel);
    });

    // drag to pan, two fingers to pinch-zoom
    const drag = useRef({ ptrs: new Map(), start: null, moved: false, pinch: null });
    const onPointerDown = (e) => {
        const d = drag.current;
        d.ptrs.set(e.pointerId, [e.clientX, e.clientY]);
        d.moved = false;
        d.start = { x: e.clientX, y: e.clientY, cx: view.current.cx, cy: view.current.cy };
        if (d.ptrs.size === 2) {
            const [a, b] = [...d.ptrs.values()];
            d.pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z: view.current.z };
        }
    };
    const onPointerMove = (e) => {
        const d = drag.current;
        if (!d.ptrs.has(e.pointerId)) {
            const el = e.target.closest?.("[data-tip]");
            if (!el) return setTip(null);
            const r = hostRef.current.getBoundingClientRect();
            setTip({
                title: el.dataset.tip,
                sub: el.dataset.tipSub || "",
                x: Math.min(Math.max(e.clientX - r.left, 90), r.width - 90),
                y: Math.max(e.clientY - r.top, 60),
            });
            return;
        }
        d.ptrs.set(e.pointerId, [e.clientX, e.clientY]);
        if (d.ptrs.size === 2 && d.pinch) {
            const [a, b] = [...d.ptrs.values()];
            const dist = Math.hypot(a[0] - b[0], a[1] - b[1]);
            zoomAt(pt({ clientX: (a[0] + b[0]) / 2, clientY: (a[1] + b[1]) / 2 }), (d.pinch.z * dist) / d.pinch.d / view.current.z);
            d.moved = true;
            return;
        }
        const dx = e.clientX - d.start.x;
        const dy = e.clientY - d.start.y;
        if (!d.moved && Math.hypot(dx, dy) < 6) return;
        if (!d.moved) {
            d.moved = true;
            svgRef.current.setPointerCapture(e.pointerId);
            setTip(null);
        }
        const u = unit();
        view.current.cx = d.start.cx - dx / u;
        view.current.cy = d.start.cy - dy / u;
        apply();
    };
    const onPointerEnd = (e) => {
        const d = drag.current;
        d.ptrs.delete(e.pointerId);
        if (d.ptrs.size < 2) d.pinch = null;
        if (d.ptrs.size === 1) {
            const [p] = [...d.ptrs.values()];
            d.start = { x: p[0], y: p[1], cx: view.current.cx, cy: view.current.cy };
        }
    };
    const onClickCapture = (e) => {
        // a drag is not a click
        if (drag.current.moved) {
            e.stopPropagation();
            e.preventDefault();
            drag.current.moved = false;
        }
    };
    const zoomBtn = (kind) => {
        const v = view.current;
        if (kind === "reset") animateTo(W / 2, H / 2, 1);
        else animateTo(v.cx, v.cy, v.z * (kind === "in" ? 1.6 : 1 / 1.6));
    };

    const u = unit();

    return (
        <div className="ess_map" ref={hostRef} style={{ "--ar": W / H }}>
            <svg
                ref={svgRef}
                className="ess_map_svg"
                viewBox={`0 0 ${W} ${H}`}
                role="img"
                aria-label={label}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerEnd}
                onPointerCancel={onPointerEnd}
                onPointerLeave={() => setTip(null)}
                onClickCapture={onClickCapture}
                onClick={onClick}
                onDoubleClick={(e) => {
                    e.preventDefault();
                    const p = pt(e);
                    animateTo(p[0], p[1], view.current.z * 1.8);
                }}
            >
                <g className="ess_map_base" dangerouslySetInnerHTML={{ __html: base }} />
                <g className="ess_map_ov">{overlay ? overlay({ unit: u, z: view.current.z }) : null}</g>
            </svg>
            {tip && (
                <div className="ess_map_tip" style={{ left: tip.x, top: tip.y }}>
                    {tip.title}
                    {tip.sub && <small>{tip.sub}</small>}
                </div>
            )}
            <div className="ess_map_ctrl">
                <button type="button" aria-label="Zoom in" onClick={() => zoomBtn("in")}>
                    +
                </button>
                <button type="button" aria-label="Zoom out" onClick={() => zoomBtn("out")}>
                    −
                </button>
                <button type="button" aria-label="Show whole map" onClick={() => zoomBtn("reset")}>
                    <EssIcon name="expand" />
                </button>
            </div>
            {hint && <span className="ess_map_hint">{hint}</span>}
        </div>
    );
});

// escape text for the outline markup string
export const escAttr = (s = "") =>
    String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
