"use client";

import { useEffect, useRef, useState } from "react";
import { getImageURL } from "@/lib";
import { EssIcon } from "./ess-icons";
import { essArt } from "./ess-art";
import { ESS_ANCHORS, asList, parseLines } from "./utils";
import { useEssDisplay } from "./mode";
import { EssMediaPanel, toMediaItem } from "./media-panel";

// hotspot position of each BESS part on the diagram
const HOTSPOTS = { rack: [300, 180], bms: [150, 150], pcs: [520, 170], thermal: [70, 120], ems: [205, 215] };

const BessDiagram = ({ components, current, onSelect }) => {
    const activePart = components[current]?.part;
    const partClass = (id) => `ess_part${activePart === id ? " on" : ""}`;

    return (
        <svg className="ess_bess_svg focus" viewBox="22 54 576 222" role="img" aria-label="Cutaway of a BESS container">
            <rect x="30" y="80" width="560" height="190" rx="6" fill="#F7FAF9" stroke="#B9C6C1" />
            <rect x="30" y="80" width="560" height="10" fill="#0DB02B" />
            <g className={partClass("thermal")}>
                <rect x="40" y="96" width="70" height="160" rx="4" fill="#E3EAE7" stroke="#9FB1AA" />
                {[0, 1, 2].map((i) => (
                    <g key={i}>
                        <circle cx="75" cy={126 + i * 48} r="18" fill="none" stroke="#7F948C" strokeWidth="3" />
                        <path d={`M75 ${126 + i * 48}m-12 0a12 12 0 0 1 24 0`} stroke="#7F948C" strokeWidth="3" fill="none" />
                    </g>
                ))}
            </g>
            <g className={partClass("bms")}>
                <rect x="122" y="96" width="60" height="110" rx="4" fill="#E9EFEC" stroke="#9FB1AA" />
                {[0, 1, 2, 3].map((i) => (
                    <g key={i}>
                        <rect x="130" y={106 + i * 22} width="44" height="14" rx="2" fill="#00793F" opacity=".75" />
                        <circle cx="168" cy={113 + i * 22} r="2.5" fill="#7EE08C" />
                    </g>
                ))}
            </g>
            <g className={partClass("ems")}>
                <rect x="122" y="214" width="110" height="42" rx="4" fill="#0E3B2E" stroke="#9FB1AA" />
                <path d="M130 246l18-14 14 8 22-16 18 10 14-8" fill="none" stroke="#7EE08C" strokeWidth="2.5" />
            </g>
            <g className={partClass("rack")}>
                {[...Array(10)].map((_, i) => (
                    <g key={i}>
                        <rect x={238 + i * 24} y="98" width="20" height="150" rx="2" fill="#E9EFEC" stroke="#9FB1AA" />
                        {[...Array(8)].map((__, j) => (
                            <rect
                                key={j}
                                x={241 + i * 24}
                                y={104 + j * 18}
                                width="14"
                                height="13"
                                rx="1.5"
                                fill="#00A19A"
                                opacity={0.55 + ((i + j) % 3) * 0.15}
                            />
                        ))}
                    </g>
                ))}
            </g>
            <g className={partClass("pcs")}>
                <rect x="486" y="96" width="94" height="160" rx="4" fill="#E9EFEC" stroke="#9FB1AA" />
                <rect x="498" y="110" width="70" height="40" rx="3" fill="#D5DED9" />
                <path d="M506 130c6-10 12-10 18 0s12 10 18 0 12-10 18 0" stroke="#00A19A" strokeWidth="3" fill="none" />
                {[0, 1, 2, 3].map((i) => (
                    <path key={i} d={`M500 ${170 + i * 14}h66`} stroke="#B9C6C1" strokeWidth="3" />
                ))}
                <circle cx="510" cy="236" r="5" fill="#E1352B" opacity=".85" />
            </g>
            <text x="270" y="72" className="ess_bess_label">WAAREE BESS</text>
            {components.map((c, i) => {
                const pos = HOTSPOTS[c.part];
                if (!pos) return null;
                const [x, y] = pos;
                return (
                    <g
                        key={i}
                        className={`ess_hot${i === current ? " on" : ""}`}
                        tabIndex={0}
                        role="button"
                        aria-label={c.name}
                        onClick={() => onSelect(i)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                onSelect(i);
                            }
                        }}
                    >
                        <circle className="pulse" cx={x} cy={y} r="18" />
                        <circle className="ring" cx={x} cy={y} r="18" />
                        <text x={x} y={y}>{i + 1}</text>
                    </g>
                );
            })}
        </svg>
    );
};

// "0:12", "0.12", "1:05" or "12" -> seconds
const toSeconds = (v = "") => {
    const bits = String(v).trim().split(/[:.]/).map((n) => parseInt(n, 10) || 0);
    return bits.length > 1 ? bits[bits.length - 2] * 60 + bits[bits.length - 1] : bits[0] || 0;
};

// CMS: { title, description, stages: [{ name, note, art, image }],
//        ecosystem_title, ecosystem, bess_title, bess_description,
//        components: [{ name, full, part, what, points }], youtube,
//        video_parts: [{ name, from, points }] }
// kiosk screen: the video replaces the "Inside the BESS" diagram on the left and the
// right panel shows the video part playing now (video_parts, by start time)
export const EssCellToSystem = ({ data = {}, slug = "ess_cell_to_system" }) => {
    const { title = "", description = "", ecosystem_title = "", bess_title = "", bess_description = "" } = data;
    const stages = asList(data?.stages).filter((s) => s?.name);
    const ecosystem = parseLines(data?.ecosystem);
    const components = asList(data?.components).filter((c) => c?.name);
    const [current, setCurrent] = useState(0);
    const [touring, setTouring] = useState(false);

    useEffect(() => {
        if (!touring || components.length < 2) return;
        const timer = setInterval(() => setCurrent((c) => (c + 1) % components.length), 3500);
        return () => clearInterval(timer);
    }, [touring, components.length]);

    const select = (i) => {
        setTouring(false);
        setCurrent(i);
    };
    const step = (dir) => select((current + dir + components.length) % components.length);
    const comp = components[current];
    const display = useEssDisplay();

    // kiosk: the right panel follows the video, part by part, from each part's start time
    const parts = asList(data?.video_parts)
        .filter((p) => p?.name)
        .map((p) => ({ ...p, at: toSeconds(p.from) }))
        .sort((a, b) => a.at - b.at);
    const [clock, setClock] = useState({ t: 0, d: 0 });
    const setTime = (t, d = 0) => setClock({ t, d });
    const time = clock.t;
    const seekRef = useRef(null);
    const partAt = Math.max(0, parts.reduce((found, p, i) => (time + 0.25 >= p.at ? i : found), 0));
    const part = parts[partAt];
    // stage row as a progress tracker: stage i goes with video part i
    const tracking = display && parts.length > 0;
    const stageFill = (i) => {
        if (!tracking || i >= parts.length || time <= 0) return 0;
        if (i < partAt) return 100;
        if (i > partAt) return 0;
        const start = parts[i].at;
        const end = parts[i + 1]?.at ?? (clock.d || start + 15);
        return Math.max(0, Math.min(100, ((time - start) / Math.max(1, end - start)) * 100));
    };

    return (
        <section className="ess_section ess_section_alt ess_cell" id={ESS_ANCHORS.cellToSystem} data-slug={slug}>
            <div className="custom-container">
                <div className="ess_head">
                    <h2 className="ess_title" dangerouslySetInnerHTML={{ __html: title }} />
                    {description && <p className="ess_lead" dangerouslySetInnerHTML={{ __html: description }} />}
                </div>

                {stages.length > 0 && (
                    <div className="ess_card ess_chain_card">
                        <ol className={`ess_chain${tracking ? " essd_tracking" : ""}${tracking && time > 0 ? " essd_started" : ""}`}>
                            {stages.map((s, idx) => {
                                const src = s.image?.src ? getImageURL(s.image.src) : "";
                                const fill = stageFill(idx);
                                const cls = !tracking
                                    ? undefined
                                    : idx === partAt && time > 0
                                      ? "essd_stage_on"
                                      : fill >= 100
                                        ? "essd_stage_done"
                                        : undefined;
                                return (
                                    <li key={idx} className={cls}>
                                        {tracking && idx < parts.length && (
                                            <i className="essd_stage_bar" aria-hidden="true">
                                                <i style={{ width: `${fill}%` }} />
                                            </i>
                                        )}
                                        <span className="ess_chain_visual">
                                            {src ? (
                                                <img src={src} alt={s.image?.alt || s.name} />
                                            ) : s.art ? (
                                                <span className="ess_art" dangerouslySetInnerHTML={{ __html: essArt(s.art) }} />
                                            ) : null}
                                        </span>
                                        <span className="ess_chain_stage">Stage {idx + 1}</span>
                                        <b>{s.name}</b>
                                        {s.note && <small>{s.note}</small>}
                                    </li>
                                );
                            })}
                        </ol>
                        {ecosystem.length > 0 && (
                            <div className="ess_strip ess_strip_inner">
                                {ecosystem_title && <h4>{ecosystem_title}</h4>}
                                {ecosystem.map(([icon, text], idx) => (
                                    <span key={idx}>
                                        <EssIcon name={icon} />
                                        {text}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {display && (
                    <div className="ess_inside essd_video_inside">
                        <div className="ess_card essd_bess_video">
                            <EssMediaPanel
                                className="essd_video_only"
                                autoPlay
                                onTime={parts.length ? setTime : undefined}
                                seekRef={seekRef}
                                items={[toMediaItem(bess_title || "Inside the BESS", data?.youtube, "play")]}
                                emptyText="Video to be added"
                            />
                        </div>
                        {part && (
                            <div className="ess_card ess_comp_panel essd_part_panel" aria-live="polite">
                                <span className="ess_eyebrow">
                                    {partAt + 1} of {parts.length}
                                </span>
                                <h3 key={partAt}>{part.name}</h3>
                                <ul className="ess_checks" key={`p${partAt}`}>
                                    {parseLines(part.points).map(([point], idx) => (
                                        <li key={idx}>
                                            <EssIcon name="check" />
                                            {point}
                                        </li>
                                    ))}
                                </ul>
                                <div className="essd_part_list">
                                    {parts.map((p, i) => (
                                        <button key={i} aria-pressed={i === partAt} onClick={() => seekRef.current?.(p.at)}>
                                            <b>{p.name}</b>
                                            <small>{p.from}</small>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {!display && components.length > 0 && (
                    <div className="ess_inside">
                        <div className="ess_card ess_inside_stage">
                            <div className="ess_inside_head">
                                <div>
                                    {bess_title && <h3>{bess_title}</h3>}
                                    {bess_description && <p>{bess_description}</p>}
                                </div>
                                <button
                                    className="ess_pill_btn"
                                    aria-pressed={touring}
                                    onClick={() => setTouring((t) => !t)}
                                >
                                    <EssIcon name="play" />
                                    {touring ? "Stop tour" : "Play tour"}
                                </button>
                            </div>
                            <BessDiagram components={components} current={current} onSelect={select} />
                            <div className="ess_comp_strip">
                                {components.map((c, i) => (
                                    <button key={i} aria-pressed={i === current} onClick={() => select(i)}>
                                        <b>
                                            {i + 1}. {c.name}
                                        </b>
                                        {c.full && <small>{c.full}</small>}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="ess_card ess_comp_panel" aria-live="polite">
                            <span className="ess_eyebrow">
                                Component {current + 1} of {components.length}
                            </span>
                            <h3>{comp.name}</h3>
                            {comp.full && <p className="ess_muted">{comp.full}</p>}
                            {comp.what && <p className="ess_comp_what">{comp.what}</p>}
                            <ul className="ess_checks">
                                {parseLines(comp.points).map(([point], idx) => (
                                    <li key={idx}>
                                        <EssIcon name="check" />
                                        {point}
                                    </li>
                                ))}
                            </ul>
                            <div className="ess_comp_nav">
                                <button onClick={() => step(-1)}>Previous</button>
                                <button onClick={() => step(1)}>Next</button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </section>
    );
};
