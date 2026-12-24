"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { EssIcon } from "./ess-icons";
import { EssLightbox } from "./lightbox";
import {
    ESS_MAP_URLS,
    EssMap,
    MapLabel,
    clusterPoints,
    escAttr,
    mercator,
    placeLabels,
    useMapData,
    useSeen,
} from "./map-view";
import { ESS_ANCHORS, StatList, asList, isYes, parseLines } from "./utils";
import { useEssDisplay } from "./mode";
import { EssMediaPanel, mediaSrc, toMediaItem } from "./media-panel";

const FACTS = [
    ["factory", "Plant type", "type"],
    ["layers", "Installed capacity", "capacity"],
    ["box", "Products manufactured", "products"],
    ["area", "Facility area", "area"],
    ["cal", "Year of commissioning", "year"],
];

// CMS: { title, description, stats, others_title,
//        plants: [{ name, state, latitude, longitude, featured, title, type, capacity,
//                   products, area, year, video, youtube, image, gallery }] }
// kiosk screen: shows only the plant media, first of youtube link, uploaded video, photo (image)
// gallery: one per line, "icon | caption | image path"
export const EssManufacturing = ({ data = {}, slug = "ess_manufacturing" }) => {
    const { title = "", description = "", stats, others_title = "" } = data;
    const plants = useMemo(
        () =>
            asList(data?.plants)
                .filter((p) => p?.name)
                .map((p, i) => ({
                    ...p,
                    id: String(i),
                    lat: parseFloat(p.latitude),
                    lon: parseFloat(p.longitude),
                    featured: isYes(p.featured),
                }))
                .filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lon)),
        [data?.plants]
    );
    const sectionRef = useRef(null);
    const mapRef = useRef(null);
    const seen = useSeen(sectionRef);
    const geo = useMapData(ESS_MAP_URLS.india, seen);
    const [current, setCurrent] = useState(() => {
        const i = plants.findIndex((p) => p.featured);
        return i >= 0 ? i : 0;
    });
    const [chip, setChip] = useState("all");
    const [light, setLight] = useState(null);
    const display = useEssDisplay();

    const proj = useMemo(() => (geo ? mercator(geo) : null), [geo]);
    const byState = useMemo(() => {
        const by = {};
        plants.forEach((p) => (by[p.state] = by[p.state] || []).push(p));
        return Object.entries(by).sort((a, b) => b[1].length - a[1].length);
    }, [plants]);

    const base = useMemo(() => {
        if (!geo) return "";
        const counts = Object.fromEntries(byState.map(([s, list]) => [s, list.length]));
        return geo.states
            .map((s) => {
                const n = counts[s.n] || 0;
                const cls = `ess_st${n ? " has" : ""}${chip === s.n ? " sel" : ""}`;
                const sub = n ? `${n} manufacturing ${n > 1 ? "facilities" : "facility"}` : "";
                return `<path class="${cls}" data-name="${escAttr(s.n)}" data-tip="${escAttr(s.n)}" data-tip-sub="${sub}" d="${s.d}"/>`;
            })
            .join("");
    }, [geo, byState, chip]);

    const selectState = (name) => {
        setChip(name);
        const map = mapRef.current;
        if (!map) return;
        if (name === "all") return map.animateTo(map.W / 2, map.H / 2, 1);
        const el = [...map.svg().querySelectorAll(".ess_st")].find((e) => e.dataset.name === name);
        if (el) map.fit(el.getBBox(), 1.25, 8);
    };

    const pickPlant = useCallback(
        (idx) => {
            setCurrent(idx);
            const p = plants[idx];
            if (p && proj && mapRef.current) {
                const [x, y] = proj(p.lat, p.lon);
                mapRef.current.animateTo(x, y, Math.max(mapRef.current.z(), 4));
            }
        },
        [plants, proj]
    );

    const fitPlants = (ids) => {
        const ps = ids.map((id) => proj(plants[+id].lat, plants[+id].lon));
        const xs = ps.map((p) => p[0]);
        const ys = ps.map((p) => p[1]);
        const w = Math.max(Math.max(...xs) - Math.min(...xs), 30);
        const h = Math.max(Math.max(...ys) - Math.min(...ys), 30);
        const cx = (Math.max(...xs) + Math.min(...xs)) / 2;
        const cy = (Math.max(...ys) + Math.min(...ys)) / 2;
        mapRef.current.fit({ x: cx - w / 2, y: cy - h / 2, width: w, height: h }, 2.2, 9);
    };

    const onMapClick = (e) => {
        const cl = e.target.closest("[data-cluster]");
        if (cl) return fitPlants(cl.dataset.cluster.split(","));
        const mk = e.target.closest("[data-plant]");
        if (mk) return pickPlant(+mk.dataset.plant);
        const st = e.target.closest(".ess_st.has");
        if (st) selectState(st.dataset.name);
    };

    const overlay = ({ unit: u }) => {
        if (!proj) return null;
        const r = 7 / u;
        const pts = plants.map((p, i) => {
            const [x, y] = proj(p.lat, p.lon);
            return { id: String(i), x, y, label: p.name, feat: p.featured, force: i === current };
        });
        // kiosk: one dot per plant, never grouped
        const groups = clusterPoints(pts, u, display ? 0 : 22);
        const singles = groups.filter((g) => g.items.length === 1).map((g) => g.items[0]);
        const multi = groups.filter((g) => g.items.length > 1);
        const occupied = [
            ...multi.map((g) => ({ x: g.x - 16 / u, y: g.y - 16 / u, w: 32 / u, h: 32 / u })),
            ...singles.map((p) => ({ x: p.x - 9 / u, y: p.y - 9 / u, w: 18 / u, h: 18 / u })),
        ];
        singles.sort((a, b) => b.force - a.force || b.feat - a.feat);
        // kiosk on a wide screen: every plant keeps its name, even where dots sit close together
        const labelled = placeLabels(singles, u, 12, occupied, display && typeof window !== "undefined" && window.innerWidth >= 900);
        return (
            <>
                {multi.map((g) => {
                    const names = g.items.map((i) => i.label).join(", ");
                    const on = g.items.some((i) => +i.id === current);
                    return (
                        <g
                            key={g.items.map((i) => i.id).join(",")}
                            className="ess_cl"
                            data-cluster={g.items.map((i) => i.id).join(",")}
                            data-tip={`${g.items.length} facilities`}
                            data-tip-sub={names}
                            role="button"
                            tabIndex={0}
                            aria-label={`${g.items.length} facilities: ${names}. Zoom in`}
                        >
                            {on && <circle className="ring" cx={g.x} cy={g.y} r={20 / u} />}
                            <circle cx={g.x} cy={g.y} r={15 / u} />
                            <text x={g.x} y={g.y} fontSize={13 / u}>
                                {g.items.length}
                            </text>
                        </g>
                    );
                })}
                {labelled.map((p) => (
                    <g
                        key={p.id}
                        className={`ess_mk${p.feat ? " feat" : ""}${+p.id === current ? " on" : ""}`}
                        data-plant={p.id}
                        data-tip={p.label}
                        data-tip-sub={plants[+p.id].state}
                        role="button"
                        tabIndex={0}
                        aria-label={p.label}
                    >
                        <MapLabel box={p.box} text={p.label} u={u} />
                        <circle className="halo" cx={p.x} cy={p.y} r={r} />
                        <circle className="dot" cx={p.x} cy={p.y} r={r} />
                    </g>
                ))}
            </>
        );
    };

    const plant = plants[Math.min(current, plants.length - 1)];
    const gallery = parseLines(plant?.gallery);
    const placeName = (p) => (p.state && p.state !== p.name ? `${p.name}, ${p.state}` : p.name);

    return (
        <section className="ess_section ess_mfg" id={ESS_ANCHORS.manufacturing} data-slug={slug} ref={sectionRef}>
            <div className="custom-container">
                <div className="ess_head">
                    <h2 className="ess_title" dangerouslySetInnerHTML={{ __html: title }} />
                    {description && <p className="ess_lead" dangerouslySetInnerHTML={{ __html: description }} />}
                </div>

                <div className="ess_mfg_grid">
                    <StatList text={stats} />

                    <div className="ess_card ess_map_panel">
                        <div className="ess_map_chips">
                            <button aria-pressed={chip === "all"} onClick={() => selectState("all")}>
                                All India <i>{plants.length}</i>
                            </button>
                            {byState.map(([state, list]) => (
                                <button key={state} aria-pressed={chip === state} onClick={() => selectState(state)}>
                                    {state} <i>{list.length}</i>
                                </button>
                            ))}
                        </div>
                        {geo ? (
                            <EssMap
                                ref={mapRef}
                                W={geo.W}
                                H={geo.H}
                                base={base}
                                maxZ={14}
                                hint="Drag to move, pinch or scroll to zoom"
                                overlay={overlay}
                                onClick={onMapClick}
                                label="Map of Waaree manufacturing facilities in India"
                            />
                        ) : (
                            <div className="ess_map ess_map_loading" aria-busy="true" />
                        )}
                        <div className="ess_legend ess_map_legend">
                            <span>
                                <i className="ess_key feat" />
                                Integrated BESS plant
                            </span>
                            <span>
                                <i className="ess_key" />
                                Other facility
                            </span>
                            {!display && (
                                <span>
                                    <i className="ess_key group" />
                                    Group of plants (select to zoom)
                                </span>
                            )}
                        </div>
                    </div>

                    {plant && display && (
                        <div className="ess_card ess_plant essd_plant" aria-live="polite">
                            <div className="essd_panel_head">
                                <div>
                                    <h3>{placeName(plant)}</h3>
                                    <span>{plant.title || "Manufacturing facility"}</span>
                                </div>
                                {plants.length > 1 && (
                                    <div className="essd_pager">
                                        <button
                                            type="button"
                                            aria-label="Previous facility"
                                            onClick={() => pickPlant((current - 1 + plants.length) % plants.length)}
                                        >
                                            <EssIcon name="left" />
                                        </button>
                                        <span>
                                            {current + 1} of {plants.length}
                                        </span>
                                        <button
                                            type="button"
                                            aria-label="Next facility"
                                            onClick={() => pickPlant((current + 1) % plants.length)}
                                        >
                                            <EssIcon name="arrow" />
                                        </button>
                                    </div>
                                )}
                            </div>
                            {/* kiosk: just the plant media (YouTube link, uploaded video, or photo) */}
                            <EssMediaPanel
                                className="essd_video_only"
                                autoPlay
                                items={[toMediaItem(placeName(plant), [plant.youtube, plant.video, plant.image].find((v) => mediaSrc(v).trim()), "play")]}
                                emptyText="Photo or video to be added"
                            />
                        </div>
                    )}

                    {plant && !display && (
                        <div className="ess_card ess_plant" aria-live="polite">
                            <div className="ess_plant_head">
                                <h3>{placeName(plant)}</h3>
                                <span>{plant.title || "Manufacturing facility"}</span>
                            </div>
                            <div className="ess_plant_body">
                                <button
                                    type="button"
                                    className="ess_plant_video"
                                    onClick={() =>
                                        setLight({
                                            title: `${plant.name}: plant video`,
                                            // CMS video fields arrive as { src }
                                            video: typeof plant.video === "object" ? plant.video?.src : plant.video,
                                        })
                                    }
                                >
                                    <span className="ess_play">
                                        <EssIcon name="play" />
                                    </span>
                                    <small>Plant video</small>
                                </button>
                                <div className="ess_facts">
                                    {FACTS.map(([icon, label, key]) => (
                                        <div className="ess_fact" key={key}>
                                            <EssIcon name={icon} />
                                            <div>
                                                <small>{label}</small>
                                                <b>{plant[key] || "Details to be added"}</b>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            {gallery.length > 0 && (
                                <div className="ess_gallery">
                                    {gallery.map(([icon, caption, image], i) => (
                                        <button
                                            type="button"
                                            key={i}
                                            onClick={() => setLight({ title: caption, image })}
                                        >
                                            <EssIcon name={icon} />
                                            <b>{caption}</b>
                                            <small>{image ? "View photo" : "Photo to add"}</small>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {plants.length > 1 && (
                    <div className="ess_card ess_strip ess_others">
                        {others_title && <h4>{others_title}</h4>}
                        <div className="ess_others_row">
                            {plants.map((p, i) => (
                                <button key={i} aria-pressed={i === current} onClick={() => pickPlant(i)}>
                                    <EssIcon name="pin" />
                                    {placeName(p)}
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </div>
            <EssLightbox item={light} onClose={() => setLight(null)} />
        </section>
    );
};
