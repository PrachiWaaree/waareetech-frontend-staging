"use client";

import { useMemo, useRef, useState } from "react";
import { EssIcon } from "./ess-icons";
import { ESS_ANCHORS, asList, parseLines, parseNumbers } from "./utils";

const W = 760;
const H = 320;
const PAD = { l: 56, r: 16, t: 24, b: 36 };
const SERIES_CLASS = ["ess_line_a", "ess_line_b", "ess_line_c"];
const HOUR_TICKS = [0, 3, 6, 9, 12, 15, 18, 21, 24];

const hourLabel = (h) => {
    const hr = Math.round(h) % 24;
    const suffix = hr < 12 ? "AM" : "PM";
    return `${hr % 12 === 0 ? 12 : hr % 12} ${suffix}`;
};

// monotone cubic path (no overshoot, so flat/capped lines stay flat)
const monotonePath = (pts) => {
    const n = pts.length;
    if (n < 2) return "";
    const dx = [], dy = [], m = [];
    for (let i = 0; i < n - 1; i++) {
        dx[i] = pts[i + 1][0] - pts[i][0];
        dy[i] = pts[i + 1][1] - pts[i][1];
        m[i] = dy[i] / dx[i];
    }
    const t = [m[0]];
    for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
    t[n - 1] = m[n - 2];
    for (let i = 0; i < n - 1; i++) {
        if (m[i] === 0) {
            t[i] = 0;
            t[i + 1] = 0;
            continue;
        }
        const a = t[i] / m[i];
        const b = t[i + 1] / m[i];
        const s = a * a + b * b;
        if (s > 9) {
            const k = 3 / Math.sqrt(s);
            t[i] = k * a * m[i];
            t[i + 1] = k * b * m[i];
        }
    }
    let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < n - 1; i++) {
        const c1x = pts[i][0] + dx[i] / 3;
        const c1y = pts[i][1] + (t[i] * dx[i]) / 3;
        const c2x = pts[i + 1][0] - dx[i] / 3;
        const c2y = pts[i + 1][1] - (t[i + 1] * dx[i]) / 3;
        d += `C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${pts[i + 1][0].toFixed(1)} ${pts[i + 1][1].toFixed(1)}`;
    }
    return d;
};

const valueAt = (values, hour) => {
    const step = 24 / (values.length - 1);
    const i = Math.min(values.length - 2, Math.max(0, Math.floor(hour / step)));
    const f = (hour - i * step) / step;
    return values[i] + (values[i + 1] - values[i]) * f;
};

// 0 -> "0", 49.5 -> "49.5", 38.271 -> "38.27", 120.4 -> "120"
const formatValue = (v) => String(+v.toFixed(Math.abs(v) >= 100 ? 0 : 2));

const UseCaseChart = ({ useCase }) => {
    const series = parseLines(useCase.series)
        .map(([label, values]) => ({ label, values: parseNumbers(values) }))
        .filter((s) => s.values.length >= 2);
    const notes = parseLines(useCase.notes).map(([h, v, text]) => ({ h: +h, v: +v, text }));
    const [outFrom, outTo] = parseNumbers(String(useCase.outage || "").replace("-", " "));
    const [mode, setMode] = useState("all");
    const [hover, setHover] = useState(null);
    const svgRef = useRef(null);

    const { yMin, yMax, ticks } = useMemo(() => {
        const all = series.flatMap((s) => s.values);
        const lo = Number.isFinite(parseFloat(useCase.y_min)) ? parseFloat(useCase.y_min) : Math.min(0, ...all);
        const hi = Number.isFinite(parseFloat(useCase.y_max)) ? parseFloat(useCase.y_max) : Math.max(...all) * 1.15;
        const custom = parseNumbers(useCase.y_ticks);
        const t = custom.length ? custom : [0, 1, 2, 3, 4].map((i) => lo + ((hi - lo) * i) / 4);
        return { yMin: lo, yMax: hi, ticks: t };
    }, [useCase]);

    if (!series.length) return null;

    const x = (h) => PAD.l + (h / 24) * (W - PAD.l - PAD.r);
    const y = (v) => PAD.t + (1 - (v - yMin) / (yMax - yMin)) * (H - PAD.t - PAD.b);
    const visible = (i) => mode === "all" || mode === i;

    const onMove = (e) => {
        // screen -> chart coordinates (works however the chart is scaled to fit)
        const svg = svgRef.current;
        const ctm = svg?.getScreenCTM();
        if (!ctm) return;
        const pt = svg.createSVGPoint();
        pt.x = e.clientX;
        pt.y = e.clientY;
        const px = pt.matrixTransform(ctm.inverse()).x;
        const h = ((px - PAD.l) / (W - PAD.l - PAD.r)) * 24;
        setHover(h >= 0 && h <= 24 ? h : null);
    };

    return (
        <div className="ess_chart">
            <div className="ess_chart_bar">
                <div className="ess_legend">
                    {series.map((s, i) => (
                        <span key={i} className={SERIES_CLASS[i]}>
                            <i />
                            {s.label}
                        </span>
                    ))}
                </div>
                {series.length > 1 && (
                    <div className="ess_toggle" role="group" aria-label="Chart view">
                        <button aria-pressed={mode === "all"} onClick={() => setMode("all")}>
                            Compare
                        </button>
                        {series.slice(0, 2).map((s, i) => (
                            <button key={i} aria-pressed={mode === i} onClick={() => setMode(i)}>
                                {s.label.split("(")[0].trim()}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {useCase.y_label && <p className="ess_chart_unit">{useCase.y_label}</p>}
            <div className="ess_chart_scroll">
                <svg
                    ref={svgRef}
                    viewBox={`0 0 ${W} ${H}`}
                    className="ess_chart_svg"
                    role="img"
                    aria-label={`${useCase.name} chart`}
                    onMouseMove={onMove}
                    onMouseLeave={() => setHover(null)}
                    onTouchStart={(e) => onMove(e.touches[0])}
                    onTouchMove={(e) => onMove(e.touches[0])}
                >
                    {Number.isFinite(outFrom) && Number.isFinite(outTo) && (
                        <rect className="ess_outage" x={x(outFrom)} y={PAD.t} width={x(outTo) - x(outFrom)} height={H - PAD.t - PAD.b} />
                    )}
                    {ticks.map((t, i) => (
                        <g key={i}>
                            <line className="ess_grid" x1={PAD.l} x2={W - PAD.r} y1={y(t)} y2={y(t)} />
                            <text className={`ess_axis${i === 0 ? " ess_axis_base" : ""}`} x={PAD.l - 10} y={y(t)} textAnchor="end" dominantBaseline="central">
                                {formatValue(t)}
                            </text>
                        </g>
                    ))}
                    {HOUR_TICKS.map((h) => (
                        <text key={h} className={`ess_axis${h % 6 ? " ess_axis_minor" : ""}`} x={x(h)} y={H - 10} textAnchor={h === 24 ? "end" : "middle"}>
                            {hourLabel(h)}
                        </text>
                    ))}
                    {useCase.y_label && (
                        <text className="ess_axis" transform={`translate(14 ${(H - PAD.b + PAD.t) / 2}) rotate(-90)`} textAnchor="middle">
                            {useCase.y_label}
                        </text>
                    )}
                    {series.map((s, i) => {
                        const pts = s.values.map((v, k) => [x((k * 24) / (s.values.length - 1)), y(v)]);
                        return (
                            <path
                                key={i}
                                className={`ess_line ${SERIES_CLASS[i]}${visible(i) ? "" : " faded"}`}
                                d={monotonePath(pts)}
                            />
                        );
                    })}
                    {mode === "all" &&
                        notes.map((n, i) => (
                            <g key={i} className="ess_note" transform={`translate(${x(n.h)} ${y(n.v)})`}>
                                <rect x={-(n.text.length * 3.6 + 14)} y="-13" width={n.text.length * 7.2 + 28} height="26" rx="13" />
                                <text textAnchor="middle" dominantBaseline="central">
                                    {n.text}
                                </text>
                            </g>
                        ))}
                    {hover !== null && (
                        <g className="ess_hover">
                            <line x1={x(hover)} x2={x(hover)} y1={PAD.t} y2={H - PAD.b} />
                            {series.map((s, i) =>
                                visible(i) ? (
                                    <circle key={i} className={SERIES_CLASS[i]} cx={x(hover)} cy={y(valueAt(s.values, hover))} r="5" />
                                ) : null
                            )}
                        </g>
                    )}
                </svg>
            </div>

            <p className="ess_chart_read" aria-live="polite">
                {hover === null
                    ? "Move across the chart to read any hour."
                    : `${hourLabel(hover)}: ` +
                      series
                          .filter((_, i) => visible(i))
                          .map((s) => `${s.label} ${formatValue(valueAt(s.values, hover))}`)
                          .join(" · ")}
            </p>
        </div>
    );
};

// CMS: { title, description, impact_title,
//        list: [{ name, icon, description, y_label, y_min, y_max, y_ticks,
//                 series, notes, outage, flow, impact, footnote }] }
export const EssUseCases = ({ data = {}, slug = "ess_use_cases" }) => {
    const { title = "", description = "", impact_title = "" } = data;
    const cases = asList(data?.list).filter((c) => c?.name);
    const [current, setCurrent] = useState(0);

    if (!cases.length) return null;
    const uc = cases[Math.min(current, cases.length - 1)];
    const flow = parseLines(uc.flow);
    const impact = parseLines(uc.impact);

    return (
        <section className="ess_section ess_section_alt ess_uc" id={ESS_ANCHORS.useCases} data-slug={slug}>
            <div className="custom-container">
                <div className="ess_head">
                    <h2 className="ess_title" dangerouslySetInnerHTML={{ __html: title }} />
                    {description && <p className="ess_lead" dangerouslySetInnerHTML={{ __html: description }} />}
                </div>

                <div className="ess_uc_grid">
                    <div className="ess_uc_list" role="tablist" aria-label="Use cases">
                        {cases.map((c, i) => (
                            <button key={i} role="tab" aria-selected={i === current} onClick={() => setCurrent(i)}>
                                <EssIcon name={c.icon} />
                                {c.name}
                            </button>
                        ))}
                    </div>

                    <div className="ess_card ess_uc_main">
                        <h3>{uc.name}</h3>
                        {uc.description && <p dangerouslySetInnerHTML={{ __html: uc.description }} />}
                        <UseCaseChart key={current} useCase={uc} />
                        {flow.length > 0 && (
                            <div className="ess_flow">
                                {flow.map(([icon, text], i) => (
                                    <div key={i} className="ess_flow_step">
                                        <EssIcon name={icon} />
                                        <span>{text}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {impact.length > 0 && (
                        <div className="ess_card ess_uc_impact">
                            {impact_title && <h4>{impact_title}</h4>}
                            <ul>
                                {impact.map((parts, i) => {
                                    const [icon, first, second] = parts;
                                    return (
                                        <li key={i}>
                                            <EssIcon name={icon} />
                                            {second ? (
                                                <span>
                                                    <b className="ess_big">{first}</b> {second}
                                                </span>
                                            ) : (
                                                <span>{first}</span>
                                            )}
                                        </li>
                                    );
                                })}
                            </ul>
                            {uc.footnote && <small className="ess_muted">{uc.footnote}</small>}
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
};
