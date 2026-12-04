"use client";

import { useState } from "react";
import { getImageURL } from "@/lib";
import { ESS_ICONS, EssIcon } from "./ess-icons";
import { essArt } from "./ess-art";
import { ESS_ANCHORS, asList, parseLines } from "./utils";

const CX = 400;
const CY = 370;
const R_OUT = 340;
const R_IN = 150;
const GAP = 1.2; // degrees between wedges

const point = (r, deg) => {
    const rad = (deg * Math.PI) / 180;
    return [CX + r * Math.cos(rad), CY + r * Math.sin(rad)];
};

const wedgePath = (a0, a1) => {
    const [x1, y1] = point(R_OUT, a0);
    const [x2, y2] = point(R_OUT, a1);
    const [x3, y3] = point(R_IN, a1);
    const [x4, y4] = point(R_IN, a0);
    return `M${x1} ${y1}A${R_OUT} ${R_OUT} 0 0 1 ${x2} ${y2}L${x3} ${y3}A${R_IN} ${R_IN} 0 0 0 ${x4} ${y4}Z`;
};

// split a label into at most two lines for the wedge
const labelLines = (text = "") => {
    const words = String(text).split(" ");
    if (words.length < 2 || text.length < 12) return [text];
    const mid = Math.ceil(words.length / 2);
    return [words.slice(0, mid).join(" "), words.slice(mid).join(" ")];
};

// CMS: { title, description, center_title, center_text,
//        list: [{ name, icon, need, system_name, system_note, system_art, system_image, problems }] }
export const EssApplications = ({ data = {}, slug = "ess_applications" }) => {
    const { title = "", description = "", center_title = "", center_text = "" } = data;
    const sectors = asList(data?.list).filter((s) => s?.name);
    const [current, setCurrent] = useState(0);

    if (!sectors.length) return null;
    const sector = sectors[Math.min(current, sectors.length - 1)];
    const span = 180 / sectors.length;
    const sysSrc = sector.system_image?.src ? getImageURL(sector.system_image.src) : "";

    return (
        <section className="ess_section ess_apps" id={ESS_ANCHORS.applications} data-slug={slug}>
            <div className="custom-container">
                <div className="ess_head">
                    <h2 className="ess_title" dangerouslySetInnerHTML={{ __html: title }} />
                    {description && <p className="ess_lead" dangerouslySetInnerHTML={{ __html: description }} />}
                </div>

                <div className="ess_apps_grid">
                    <div className="ess_card ess_apps_wheel">
                        <svg viewBox="40 20 720 360" role="group" aria-label="Application sectors">
                            {sectors.map((s, i) => {
                                const a0 = 180 + i * span + GAP / 2;
                                const a1 = 180 + (i + 1) * span - GAP / 2;
                                const [lx, ly] = point((R_OUT + R_IN) / 2, (a0 + a1) / 2);
                                const lines = labelLines(s.name);
                                const icon = ESS_ICONS[String(s.icon || "").replace(/^i-/, "")];
                                return (
                                    <g
                                        key={i}
                                        className={`ess_wedge${i === current ? " on" : ""}`}
                                        role="button"
                                        tabIndex={0}
                                        aria-pressed={i === current}
                                        aria-label={s.name}
                                        onClick={() => setCurrent(i)}
                                        onKeyDown={(e) => {
                                            if (e.key === "Enter" || e.key === " ") {
                                                e.preventDefault();
                                                setCurrent(i);
                                            }
                                        }}
                                    >
                                        <path d={wedgePath(a0, a1)} />
                                        {icon && (
                                            <svg
                                                x={lx - 16}
                                                y={ly - 40}
                                                width="32"
                                                height="32"
                                                viewBox="0 0 24 24"
                                                className="ess_wedge_icon"
                                                dangerouslySetInnerHTML={{ __html: icon }}
                                            />
                                        )}
                                        <text x={lx} y={ly + 12}>
                                            {lines.map((line, n) => (
                                                <tspan key={n} x={lx} dy={n === 0 ? 0 : 20}>
                                                    {line}
                                                </tspan>
                                            ))}
                                        </text>
                                    </g>
                                );
                            })}
                            <text x={CX} y={CY - 52} className="ess_wheel_title">
                                {center_title}
                            </text>
                            <text x={CX} y={CY - 22} className="ess_wheel_text">
                                {center_text}
                            </text>
                        </svg>

                        {/* small screens: plain buttons instead of the wheel */}
                        <div className="ess_apps_buttons">
                            {sectors.map((s, i) => (
                                <button key={i} aria-pressed={i === current} onClick={() => setCurrent(i)}>
                                    <EssIcon name={s.icon} />
                                    {s.name}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="ess_card ess_apps_detail" aria-live="polite">
                        <h3>{sector.name}</h3>
                        {sector.need && <p dangerouslySetInnerHTML={{ __html: sector.need }} />}
                        {sector.system_name && (
                            <>
                                <span className="ess_eyebrow">Recommended system</span>
                                <div className="ess_system">
                                    <span className="ess_system_visual">
                                        {sysSrc ? (
                                            <img src={sysSrc} alt={sector.system_name} />
                                        ) : sector.system_art ? (
                                            <span className="ess_art ess_art_small" dangerouslySetInnerHTML={{ __html: essArt(sector.system_art) }} />
                                        ) : null}
                                    </span>
                                    <span>
                                        <b>{sector.system_name}</b>
                                        {sector.system_note && <small>{sector.system_note}</small>}
                                    </span>
                                </div>
                            </>
                        )}
                        {parseLines(sector.problems).length > 0 && (
                            <>
                                <span className="ess_eyebrow">Problems it solves</span>
                                <ul className="ess_chips">
                                    {parseLines(sector.problems).map(([p], idx) => (
                                        <li key={idx}>{p}</li>
                                    ))}
                                </ul>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
};
