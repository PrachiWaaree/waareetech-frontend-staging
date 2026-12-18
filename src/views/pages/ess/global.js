"use client";

import { useMemo, useRef, useState } from "react";
import { EssIcon } from "./ess-icons";
import { ESS_MAP_URLS, EssMap, MapLabel, escAttr, naturalEarth, placeLabels, useMapData, useSeen } from "./map-view";
import { ESS_ANCHORS, StatList, asList, parseLines, parseNumbers } from "./utils";
import { useEssDisplay } from "./mode";
import { EssMediaPanel, toMediaItem } from "./media-panel";

const HUB = [21, 78]; // India

// CMS: { title, description, stats, footprint_title, hub_note, adv_title, advantages,
//        footprint: [{ name, code, value, note, latitude, longitude, youtube }],
//        youtube: a YouTube link; on the kiosk screen it plays when the location is selected
//        regions    "Name | lat | lon | note"            (routes drawn from India)
//        presence   "Country | manufacturing|network | note"  (highlighted countries)
//        focus      "Label | north lat | west lon | south lat | east lon | YouTube link" (zoom buttons;
//                   kiosk: the link plays for an area with no footprint locations, e.g. India) }
//        area_stats "Area label | value | label"  (kiosk: stats shown with that area button)
//        kiosk side panel: Global view shows all the stats (first 3 large); an area shows its
//        own stats, then its locations + video
export const EssGlobal = ({ data = {}, slug = "ess_global" }) => {
    const { title = "", description = "", stats, footprint_title = "", hub_note = "", adv_title = "" } = data;
    const footprint = asList(data?.footprint)
        .filter((f) => f?.name)
        .map((f) => ({ ...f, lat: parseFloat(f.latitude), lon: parseFloat(f.longitude) }))
        .filter((f) => Number.isFinite(f.lat) && Number.isFinite(f.lon));
    const regions = parseLines(data?.regions)
        .map(([n, lat, lon, note]) => ({ n, lat: +lat, lon: +lon, note }))
        .filter((r) => r.n && Number.isFinite(r.lat) && Number.isFinite(r.lon));
    const presence = Object.fromEntries(parseLines(data?.presence).map(([country, kind, note]) => [country, { kind, note }]));
    const focus = parseLines(data?.focus)
        .map(([label, n, w, s, e, youtube = ""]) => ({ label, box: parseNumbers([n, w, s, e].join(" ")), youtube }))
        .filter((f) => f.label && f.box.length === 4);
    // kiosk: stats shown with an area button, "Area label | value | label" per line
    const areaStats = parseLines(data?.area_stats).filter(([area, value]) => area && value);
    const statsFor = (label) =>
        areaStats
            .filter(([area]) => area.toLowerCase() === String(label).toLowerCase())
            .map(([, value, text = ""]) => `${value} | ${text}`)
            .join("\n");
    const inBox =(f, [north, west, south, east]) => f.lat <= north && f.lat >= south && f.lon >= west && f.lon <= east;
    const advantages = parseLines(data?.advantages);

    const sectionRef = useRef(null);
    const mapRef = useRef(null);
    const seen = useSeen(sectionRef);
    const geo = useMapData(ESS_MAP_URLS.world, seen);
    const [current, setCurrent] = useState(-1);
    const [focusIdx, setFocusIdx] = useState(-1);
    const display = useEssDisplay();
    const { panel_title = "", panel_subtitle = "" } = data;
    const proj = useMemo(() => (geo ? naturalEarth(geo) : null), [geo]);

    const base = useMemo(() => {
        if (!geo) return "";
        const countries = geo.countries
            .map((c) => {
                const p = presence[c.n];
                const cls = p ? (p.kind === "manufacturing" ? " us" : " lk") : "";
                return `<path class="ess_ctry${cls}" data-country="${escAttr(c.n)}" data-tip="${escAttr(c.n)}" data-tip-sub="${escAttr(p?.note || "")}" d="${c.d}"/>`;
            })
            .join("");
        return `${countries}<path class="ess_ctry in" data-country="India" data-tip="India" data-tip-sub="${escAttr(hub_note)}" d="${geo.india}"/>`;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [geo, data?.presence, hub_note]);

    const zoomToBox = ([north, west, south, east], pad = 1.25) => {
        const a = proj(north, west);
        const b = proj(south, east);
        mapRef.current?.fit({ x: a[0], y: a[1], width: b[0] - a[0], height: b[1] - a[1] }, pad, 7);
    };

    // kiosk side panel: what goes with the map button / location picked
    const areaSites = footprint.map((_, i) => i).filter((i) => focusIdx < 0 || inBox(footprint[i], focus[focusIdx].box));
    const sideMode = current >= 0 || (focusIdx >= 0 && areaSites.length) ? "sites" : focusIdx >= 0 ? "area" : "stats";
    const site = current >= 0 ? current : areaSites[0];

    const pickFocus = (i) => {
        setFocusIdx(i);
        setCurrent(-1);
        if (i < 0) mapRef.current?.animateTo(mapRef.current.W / 2, mapRef.current.H / 2, 1);
        else zoomToBox(focus[i].box);
    };

    const pickSite = (i) => {
        setCurrent(i);
        const f = footprint[i];
        const area = focus.findIndex((a) => inBox(f, a.box));
        if (area >= 0) setFocusIdx(area);
        const [x, y] = proj(f.lat, f.lon);
        mapRef.current?.animateTo(x, y, Math.max(4, mapRef.current.z()));
    };

    const overlay = ({ unit: u, z }) => {
        if (!proj) return null;
        const [hx, hy] = proj(...HUB);
        const arcs = regions.map((r) => {
            const [x, y] = proj(r.lat, r.lon);
            const mx = (hx + x) / 2;
            const my = Math.min(hy, y) - Math.abs(hx - x) * 0.25 - 15;
            return <path key={r.n} className="ess_arc" d={`M${hx} ${hy}Q${mx} ${my} ${x} ${y}`} />;
        });
        const close = z >= 2.2;
        const sites = (close ? footprint : []).map((f, i) => {
            const [x, y] = proj(f.lat, f.lon);
            return { x, y, label: `${f.name.split(",")[0]}: ${f.value}`, tip: f.name, sub: `${f.value}, ${f.note}`, kind: "site", idx: i, force: i === current };
        });
        const regionPts = regions.map((r) => {
            const [x, y] = proj(r.lat, r.lon);
            return { x, y, label: r.n, tip: r.n, sub: r.note, kind: "region" };
        });
        const hub = { x: hx, y: hy, label: "India", tip: "India", sub: hub_note, kind: "hub", force: true };
        const labelled = placeLabels([hub, ...sites, ...regionPts], u, 12);
        return (
            <>
                {arcs}
                {labelled.map((p, i) => (
                    <g
                        key={i}
                        className={`ess_mk${p.kind === "hub" ? " feat on" : ""}${p.kind === "site" && p.idx === current ? " on" : ""}`}
                        data-site={p.kind === "site" ? p.idx : undefined}
                        data-tip={p.tip}
                        data-tip-sub={p.sub}
                    >
                        <MapLabel box={p.box} text={p.label} u={u} />
                        <circle className="halo" cx={p.x} cy={p.y} r={(p.kind === "hub" ? 9 : 6) / u} />
                        <circle className="dot" cx={p.x} cy={p.y} r={(p.kind === "hub" ? 9 : 6) / u} />
                    </g>
                ))}
            </>
        );
    };

    return (
        <section className="ess_section ess_global" id={ESS_ANCHORS.global} data-slug={slug} ref={sectionRef}>
            <div className="custom-container">
                <div className="ess_head">
                    <h2 className="ess_title" dangerouslySetInnerHTML={{ __html: title }} />
                    {description && <p className="ess_lead" dangerouslySetInnerHTML={{ __html: description }} />}
                </div>

                <div className="ess_global_grid">
                    <StatList text={stats} />

                    <div className="ess_card ess_map_panel">
                        <div className="ess_map_chips">
                            <button aria-pressed={focusIdx === -1} onClick={() => pickFocus(-1)}>
                                Global view
                            </button>
                            {focus.map((f, i) => (
                                <button key={i} aria-pressed={focusIdx === i} onClick={() => pickFocus(i)}>
                                    {f.label}
                                </button>
                            ))}
                        </div>
                        {geo ? (
                            <EssMap
                                ref={mapRef}
                                W={geo.W}
                                H={geo.H}
                                base={base}
                                maxZ={12}
                                hint="Drag to move, scroll to zoom"
                                overlay={overlay}
                                onClick={(e) => {
                                    const site = e.target.closest("[data-site]");
                                    if (site) return pickSite(+site.dataset.site);
                                    // a click on a country zooms to the focus area containing it
                                    const c = e.target.closest("[data-country]");
                                    if (!c) return;
                                    const bb = c.getBBox();
                                    const cx = bb.x + bb.width / 2;
                                    const cy = bb.y + bb.height / 2;
                                    const i = focus.findIndex(({ box: [n, w, s, ea] }) => {
                                        const a = proj(n, w);
                                        const b = proj(s, ea);
                                        return cx >= a[0] && cx <= b[0] && cy >= a[1] && cy <= b[1];
                                    });
                                    if (i >= 0) pickFocus(i);
                                }}
                                label="World map of Waaree's global presence"
                            />
                        ) : (
                            <div className="ess_map ess_map_loading" aria-busy="true" />
                        )}
                        <div className="ess_legend ess_map_legend">
                            <span>
                                <i className="ess_key hub" />
                                India, manufacturing hub
                            </span>
                            <span>
                                <i className="ess_key mfg" />
                                Manufacturing abroad
                            </span>
                            <span>
                                <i className="ess_key net" />
                                EPC and channel network
                            </span>
                        </div>
                    </div>

                    {/* kiosk side panel follows the map buttons:
                        Global view -> all the stats, no video;
                        an area with locations (USA) -> its location cards + the selected location's video;
                        an area without locations (India + South Asia) -> that area's video */}
                    {display && (
                        <div className={`ess_card essd_side essd_side_${sideMode}`}>
                            {sideMode === "stats" && (
                                <>
                                    {(panel_title || panel_subtitle) && (
                                        <div className="essd_panel_head">
                                            <div>
                                                {panel_title && <h3>{panel_title}</h3>}
                                                {panel_subtitle && <span>{panel_subtitle}</span>}
                                            </div>
                                        </div>
                                    )}
                                    {/* the first three stats lead, the rest sit below */}
                                    <StatList text={parseLines(stats).slice(0, 3).map((l) => l.join(" | ")).join("\n")} className="ess_stats essd_statrow essd_stattop" />
                                    <StatList text={parseLines(stats).slice(3).map((l) => l.join(" | ")).join("\n")} className="ess_stats essd_statgrid" />
                                </>
                            )}
                            {sideMode === "sites" && (
                                <>
                                    {focusIdx >= 0 && <StatList text={statsFor(focus[focusIdx].label)} className="ess_stats essd_statrow essd_stattop" />}
                                    <div className="essd_fp">
                                        {areaSites.map((i) => {
                                            const f = footprint[i];
                                            return (
                                                <button type="button" key={i} aria-pressed={i === site} onClick={() => pickSite(i)}>
                                                    <span className="ess_flag">{f.code}</span>
                                                    <span>
                                                        <b>{f.name}</b>
                                                        <span className="ess_big">{f.value}</span>
                                                        {f.note && <small>{f.note}</small>}
                                                    </span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                    <EssMediaPanel
                                        className="essd_video_only"
                                        autoPlay
                                        items={[toMediaItem(`${footprint[site].name}: video`, footprint[site].youtube || footprint[site].video, "play")]}
                                        emptyText="Video to be added"
                                    />
                                </>
                            )}
                            {sideMode === "area" && (
                                <>
                                    <div className="essd_panel_head">
                                        <div>
                                            <h3>{focus[focusIdx].label}</h3>
                                        </div>
                                    </div>
                                    <StatList text={statsFor(focus[focusIdx].label)} className="ess_stats essd_statrow essd_stattop" />
                                    <EssMediaPanel
                                        className="essd_video_only"
                                        autoPlay
                                        items={[toMediaItem(focus[focusIdx].label, focus[focusIdx].youtube, "play")]}
                                        emptyText="Video to be added"
                                    />
                                </>
                            )}
                        </div>
                    )}
                    {!display && footprint.length > 0 && (
                        <div className="ess_card ess_fp">
                            {footprint_title && <h3>{footprint_title}</h3>}
                            {footprint.map((f, i) => (
                                <button key={i} aria-pressed={i === current} onClick={() => pickSite(i)}>
                                    <span className="ess_flag">{f.code}</span>
                                    <span>
                                        <b>{f.name}</b>
                                        <span className="ess_big">{f.value}</span>
                                        {f.note && <small>{f.note}</small>}
                                    </span>
                                </button>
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
