"use client";

import { useMemo, useRef, useState } from "react";
import { EssIcon } from "./ess-icons";
import { ESS_MAP_URLS, EssMap, escAttr, useMapData, useSeen } from "./map-view";
import { ESS_ANCHORS, StatList, asList, parseLines } from "./utils";
import { useEssDisplay } from "./mode";
import { EssMediaPanel, parseGallery } from "./media-panel";

const fmt = (n) => Number(n || 0).toLocaleString("en-IN");

// CMS: { title, description, stats, map_note, state_text, adv_title, advantages,
//        channels: [{ name, icon, description, count }],
//        state_data }  one line per state: "State | channel 1 | channel 2 | channel 3"
// State names must match the map, e.g. "Gujarat", "Tamil Nadu", "Delhi".
export const EssPartners = ({ data = {}, slug = "ess_partners" }) => {
    const { title = "", description = "", stats, map_note = "", adv_title = "" } = data;
    const stateText = data?.state_text || "{state} is served by Waaree franchisee stores, selling partners and retail outlets.";
    const channels = asList(data?.channels).filter((c) => c?.name);
    const advantages = parseLines(data?.advantages);
    const rows = useMemo(
        () =>
            Object.fromEntries(
                parseLines(data?.state_data).map(([state, ...nums]) => [state, nums.map((n) => parseFloat(String(n).replace(/,/g, "")) || 0)])
            ),
        [data?.state_data]
    );
    const hasData = Object.keys(rows).length > 0;
    const sectionRef = useRef(null);
    const mapRef = useRef(null);
    const seen = useSeen(sectionRef);
    const geo = useMapData(ESS_MAP_URLS.india, seen);
    const [channel, setChannel] = useState("all");
    const [picked, setPicked] = useState(null);
    const display = useEssDisplay();
    const { panel_title = "", panel_subtitle = "" } = data;

    const valueOf = (state) => {
        const r = rows[state];
        if (!r) return 0;
        return channel === "all" ? r.reduce((a, b) => a + b, 0) : r[channel] || 0;
    };

    const base = useMemo(() => {
        if (!geo) return "";
        const max = Math.max(1, ...geo.states.map((s) => valueOf(s.n)));
        return geo.states
            .map((s) => {
                const v = valueOf(s.n);
                const level = v ? (0.25 + 0.75 * (v / max)).toFixed(2) : 0;
                const sub = hasData ? (v ? `${fmt(v)} ${channel === "all" ? "partners & outlets" : channels[channel]?.name || ""}` : "No partners listed yet") : "";
                return `<path class="ess_st${v ? " val" : ""}${picked === s.n ? " sel" : ""}" style="--v:${level}" data-name="${escAttr(s.n)}" data-tip="${escAttr(s.n)}" data-tip-sub="${escAttr(sub)}" d="${s.d}"/>`;
            })
            .join("");
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [geo, rows, channel, picked]);

    const pickState = (name) => {
        setPicked(name);
        const el = [...(mapRef.current?.svg().querySelectorAll(".ess_st") || [])].find((e) => e.dataset.name === name);
        if (el) mapRef.current.fit(el.getBBox(), 1.3, 7);
    };

    const pickedRow = picked ? rows[picked] : null;

    return (
        <section className="ess_section ess_section_alt ess_partners" id={ESS_ANCHORS.partners} data-slug={slug} ref={sectionRef}>
            <div className="custom-container">
                <div className="ess_head">
                    <h2 className="ess_title" dangerouslySetInnerHTML={{ __html: title }} />
                    {description && <p className="ess_lead" dangerouslySetInnerHTML={{ __html: description }} />}
                </div>

                <div className="ess_partners_grid">
                    <StatList text={stats} />

                    <div className="ess_card ess_map_panel">
                        {channels.length > 0 && (
                            <div className="ess_map_chips">
                                <button aria-pressed={channel === "all"} onClick={() => setChannel("all")}>
                                    All channels
                                </button>
                                {channels.map((c, i) => (
                                    <button key={i} aria-pressed={channel === i} onClick={() => setChannel(i)}>
                                        {c.name} {c.count && <i>{String(c.count).split(" ")[0]}</i>}
                                    </button>
                                ))}
                            </div>
                        )}
                        {geo ? (
                            <EssMap
                                ref={mapRef}
                                W={geo.W}
                                H={geo.H}
                                base={base}
                                maxZ={8}
                                hint="Select a state to zoom in"
                                onClick={(e) => {
                                    const st = e.target.closest(".ess_st");
                                    if (st) pickState(st.dataset.name);
                                }}
                                label="Map of the Waaree partner network in India"
                            />
                        ) : (
                            <div className="ess_map ess_map_loading" aria-busy="true" />
                        )}
                        {picked && (
                            <div className="ess_state_card" aria-live="polite">
                                <b>{picked}</b>
                                {pickedRow ? (
                                    <ul>
                                        {channels.map((c, i) => (
                                            <li key={i}>
                                                <span>{c.name}</span>
                                                <b>{fmt(pickedRow[i])}</b>
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p>{stateText.replace("{state}", picked)}</p>
                                )}
                            </div>
                        )}
                        {map_note && <p className="ess_map_note">{map_note}</p>}
                    </div>

                    {display && (
                        <div className="ess_card essd_side">
                            {(panel_title || panel_subtitle) && (
                                <div className="essd_panel_head">
                                    <div>
                                        {panel_title && <h3>{panel_title}</h3>}
                                        {panel_subtitle && <span>{panel_subtitle}</span>}
                                    </div>
                                </div>
                            )}
                            <EssMediaPanel items={parseGallery(data?.gallery)} />
                            {channels.length > 0 && (
                                <div className="essd_rows">
                                    {channels.map((c, i) => (
                                        <button
                                            type="button"
                                            className="essd_row"
                                            key={i}
                                            aria-pressed={channel === i}
                                            onClick={() => setChannel(channel === i ? "all" : i)}
                                        >
                                            <span className="essd_row_icon">
                                                <EssIcon name={c.icon} />
                                            </span>
                                            <span className="essd_row_text">
                                                <b>{c.name}</b>
                                                {c.description && <small>{c.description}</small>}
                                            </span>
                                            {c.count && <b className="ess_chan_num">{String(c.count).split(" ")[0]}</b>}
                                        </button>
                                    ))}
                                </div>
                            )}
                            {advantages.length > 0 && (
                                <div className="essd_tags">
                                    {advantages.map(([icon, text], i) => (
                                        <span key={i}>
                                            <EssIcon name={icon} />
                                            {text}
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                    {!display && channels.length > 0 && (
                        <div className="ess_channels">
                            {channels.map((c, i) => (
                                <div className="ess_card ess_channel" key={i}>
                                    <span className="ess_channel_icon">
                                        <EssIcon name={c.icon} />
                                    </span>
                                    <div>
                                        <h3>{c.name}</h3>
                                        {c.description && <p>{c.description}</p>}
                                        {c.count && <p className="ess_count">{c.count}</p>}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {!display && advantages.length > 0 && (
                    <div className="ess_card ess_strip">
                        {adv_title && <h4>{adv_title}</h4>}
                        {advantages.map(([icon, text], i) => (
                            <span key={i}>
                                <EssIcon name={icon} />
                                {text}
                            </span>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
};
