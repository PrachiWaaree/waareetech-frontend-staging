"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getImageURL } from "@/lib";
import { EssIcon } from "./ess-icons";
import { EssArtDefs } from "./ess-art";
import { doorArt } from "./display-art";
import { ESSD_SKYLINE } from "./display-skyline";
import { asList, isYes, toAnchor } from "./utils";

const THEME_KEY = "ess-display-theme";
const HOME_ID = "ess-display-home";
const COUNT_SELECTOR = ".ess_stat b, .ess_count, .ess_big, .ess_keyvals b, .ess_chan_num";
const reduceMotion = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

// "4,500+" -> counts 0 -> 4,500 and keeps the "+"; "24.2 GW" keeps one decimal
const countUp = (el) => {
    const text = el.dataset.essdText || el.textContent;
    const m = text.match(/^(\D*?)(\d[\d,]*(?:\.\d+)?)(.*)$/s);
    if (!m) return;
    el.dataset.essdText = text;
    const [, pre, num, post] = m;
    const target = parseFloat(num.replace(/,/g, ""));
    if (!Number.isFinite(target) || target === 0) return;
    const decimals = (num.split(".")[1] || "").length;
    const commas = num.includes(",");
    const start = performance.now();
    const step = (now) => {
        const t = Math.min(1, (now - start) / 1100);
        const v = target * (1 - Math.pow(1 - t, 3));
        let out = v.toFixed(decimals);
        if (commas) out = Number(out).toLocaleString("en-IN", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
        el.textContent = t < 1 ? `${pre}${out}${post}` : text;
        if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
};

// Experience Centre display (kiosk screen). One per page, as the first section.
// It draws the screen frame (top bar, living background, skyline), the home
// screen with picture tiles, and switches the other ESS sections as views.
// CMS: { logo, title, description, idle_seconds, attract,
//        tiles: [{ title, note, view, art }] }   view = the section's id, e.g. ess-products
export const EssDisplay = ({ data = {}, slug = "ess_display" }) => {
    const { logo, title = "", description = "" } = data;
    const tiles = useMemo(
        () =>
            asList(data?.tiles)
                .filter((t) => t?.title && t?.view)
                .map((t) => ({ ...t, view: toAnchor(t.view) })),
        [data?.tiles]
    );
    const idleMs = Math.max(20, parseInt(data?.idle_seconds, 10) || 90) * 1000;
    const attract = data?.attract === undefined || data?.attract === "" ? true : isYes(data.attract);
    const logoSrc = logo?.src ? getImageURL(logo.src) : "";

    const topRef = useRef(null);
    const bandRef = useRef(null);
    const [active, setActive] = useState(HOME_ID);
    const [head, setHead] = useState({ title: "", lead: "" });
    const [dark, setDark] = useState(true);
    const [touring, setTouring] = useState(false);

    // screen mode, theme (dark by default on the display) and frame sizes
    useEffect(() => {
        const root = document.documentElement;
        root.classList.add("ess-app", "ess-display");
        let saved = null;
        try {
            saved = localStorage.getItem(THEME_KEY);
        } catch {}
        setDark(saved !== "light");
        const measure = () => {
            root.style.setProperty("--ess-head-h", `${topRef.current?.offsetHeight || 0}px`);
            root.style.setProperty("--ess-foot-h", `${Math.max(0, (bandRef.current?.offsetHeight || 0) - 6)}px`);
        };
        measure();
        const observer = new ResizeObserver(measure);
        [topRef.current, bandRef.current].filter(Boolean).forEach((el) => observer.observe(el));
        const noMenu = (e) => e.preventDefault();
        root.addEventListener("contextmenu", noMenu);
        return () => {
            observer.disconnect();
            root.removeEventListener("contextmenu", noMenu);
            root.classList.remove("ess-app", "ess-display", "essd-at-home", "essd-touring");
            root.removeAttribute("data-ess-theme");
        };
    }, []);

    useEffect(() => {
        document.documentElement.setAttribute("data-ess-theme", dark ? "dark" : "light");
    }, [dark]);

    const toggleTheme = () => {
        const next = !dark;
        setDark(next);
        try {
            localStorage.setItem(THEME_KEY, next ? "dark" : "light");
        } catch {}
    };

    const toggleFullscreen = () => {
        if (document.fullscreenElement) document.exitFullscreen?.();
        else document.documentElement.requestFullscreen?.().catch(() => {});
    };

    // the URL hash picks the view; anything unknown shows the home screen
    useEffect(() => {
        const sync = () => {
            const hash = toAnchor(decodeURIComponent(window.location.hash));
            const target = hash ? document.getElementById(hash) : null;
            setActive(target?.classList.contains("ess_section") ? hash : HOME_ID);
        };
        sync();
        window.addEventListener("hashchange", sync);
        return () => window.removeEventListener("hashchange", sync);
    }, []);

    useEffect(() => {
        const root = document.documentElement;
        let shown = null;
        document.querySelectorAll(".ess_section[id]").forEach((section) => {
            const on = section.id === active;
            section.classList.toggle("ess_view_on", on);
            if (on) {
                section.scrollTop = 0;
                shown = section;
            }
        });
        root.classList.toggle("essd-at-home", active === HOME_ID);
        // close any open viewer and stop videos from the previous view
        document.querySelectorAll(".ess_section:not(.ess_view_on) video").forEach((v) => v.pause());
        if (!shown || active === HOME_ID) return setHead({ title: "", lead: "" });
        setHead({
            title: shown.querySelector(".ess_head .ess_title")?.innerHTML || "",
            lead: shown.querySelector(".ess_head .ess_lead")?.textContent || "",
        });
        if (!reduceMotion()) {
            const timer = setTimeout(() => shown.querySelectorAll(COUNT_SELECTOR).forEach(countUp), 250);
            return () => clearTimeout(timer);
        }
    }, [active]);

    const showView = useCallback((anchor, fromEl) => {
        const target = anchor && document.getElementById(anchor);
        if (!target) return;
        // the view grows out of the tile that opened it
        if (fromEl && !reduceMotion()) {
            const r = fromEl.getBoundingClientRect();
            target.style.setProperty("--essd-ox", `${r.left + r.width / 2}px`);
            target.style.setProperty("--essd-oy", `${r.top + r.height / 2}px`);
            target.classList.remove("essd_grow");
            void target.offsetWidth;
            target.classList.add("essd_grow");
            setTimeout(() => target.classList.remove("essd_grow"), 700);
        }
        if (window.location.hash !== `#${anchor}`) window.location.hash = anchor;
    }, []);

    const goHome = useCallback(() => {
        if (window.location.hash) {
            history.pushState(null, "", window.location.pathname + window.location.search);
            window.dispatchEvent(new HashChangeEvent("hashchange"));
        }
    }, []);

    // kiosk: after a quiet spell go back home (fresh start for the next visitor),
    // then play an attract tour through the tiles until someone touches the screen
    useEffect(() => {
        let idleTimer = null;
        let tourTimer = null;
        let step = 0;
        const stopTour = () => {
            clearInterval(tourTimer);
            tourTimer = null;
            setTouring(false);
        };
        const startTour = () => {
            if (!attract || !tiles.length || tourTimer) return;
            setTouring(true);
            step = 0;
            const next = () => {
                const tile = tiles[step % (tiles.length + 1)];
                step += 1;
                if (tile) showView(tile.view, document.querySelector(`[data-door="${tile.view}"]`));
                else goHome();
            };
            tourTimer = setInterval(next, 11000);
        };
        const wake = () => {
            if (tourTimer) stopTour();
            clearTimeout(idleTimer);
            idleTimer = setTimeout(() => {
                window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
                document.querySelectorAll(".ess_section video").forEach((v) => v.pause());
                goHome();
                idleTimer = setTimeout(startTour, 20000);
            }, idleMs);
        };
        const events = ["pointerdown", "keydown", "wheel", "touchstart"];
        events.forEach((e) => window.addEventListener(e, wake, { passive: true }));
        wake();
        return () => {
            events.forEach((e) => window.removeEventListener(e, wake));
            clearTimeout(idleTimer);
            clearInterval(tourTimer);
        };
    }, [attract, goHome, idleMs, showView, tiles]);

    useEffect(() => {
        document.documentElement.classList.toggle("essd-touring", touring);
    }, [touring]);

    return (
        <>
            <div className="essd_bg" aria-hidden="true">
                <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
                    <defs>
                        <linearGradient id="essd-wave" x1="0" x2="1">
                            <stop offset="0" stopColor="#00A19A" />
                            <stop offset=".55" stopColor="#37B34B" />
                            <stop offset="1" stopColor="#00A19A" />
                        </linearGradient>
                        <linearGradient id="essd-grad" x1="0" x2="1">
                            <stop offset="0" stopColor="#00A19A" />
                            <stop offset=".6" stopColor="#37B34B" />
                            <stop offset="1" stopColor="#00793F" />
                        </linearGradient>
                        <pattern id="essd-cells" width="64" height="64" patternUnits="userSpaceOnUse">
                            <rect x="10" y="10" width="44" height="44" rx="6" />
                        </pattern>
                    </defs>
                    <rect className="essd_cells" width="1600" height="900" fill="url(#essd-cells)" />
                    <g className="essd_rings">
                        {[220, 300, 380, 460, 540].map((r) => (
                            <circle key={r} cx="1500" cy="-60" r={r} />
                        ))}
                    </g>
                    {[
                        ["M-400 640 C-200 560 0 720 200 640 S600 560 800 640 S1200 720 1400 640 S1800 560 2000 640", 46],
                        ["M-400 720 C-200 660 0 800 200 720 S600 660 800 720 S1200 800 1400 720 S1800 660 2000 720", 62],
                        ["M-400 560 C-200 500 0 620 200 560 S600 500 800 560 S1200 620 1400 560 S1800 500 2000 560", 80],
                    ].map(([d, t], i) => (
                        <g key={i} className="essd_wave" style={{ "--t": `${t}s` }}>
                            <path d={d} />
                        </g>
                    ))}
                </svg>
            </div>
            <EssArtDefs />

            <header className="essd_top" ref={topRef} data-slug={slug}>
                <button type="button" className="essd_icon_btn" aria-label="Home" onClick={goHome}>
                    <EssIcon name="home" />
                </button>
                <div className="essd_ptitle" aria-live="polite">
                    {head.title && <h2 dangerouslySetInnerHTML={{ __html: head.title }} />}
                    {head.lead && <p>{head.lead}</p>}
                </div>
                <span className="essd_spacer" />
                <div className="essd_tools">
                    <button
                        type="button"
                        className="essd_icon_btn"
                        aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
                        onClick={toggleTheme}
                    >
                        <EssIcon name={dark ? "sun" : "moon"} />
                    </button>
                    <button type="button" className="essd_icon_btn" aria-label="Full screen" onClick={toggleFullscreen}>
                        <EssIcon name="expand" />
                    </button>
                </div>
                {logoSrc && (
                    <span className="essd_logo">
                        <img src={logoSrc} alt={logo?.alt || "Waaree"} />
                    </span>
                )}
            </header>

            <section className="ess_section essd_home" id={HOME_ID} aria-label="Start">
                <div className="custom-container essd_home_in">
                    <div className="essd_home_head">
                        {title && <h1 dangerouslySetInnerHTML={{ __html: title }} />}
                        {description && <p dangerouslySetInnerHTML={{ __html: description }} />}
                    </div>
                    <div className="essd_doors" style={{ "--n": tiles.length || 1 }}>
                        {tiles.map((t, i) => (
                            <button
                                type="button"
                                key={i}
                                className="essd_door"
                                data-door={t.view}
                                style={{ "--i": i }}
                                onClick={(e) => showView(t.view, e.currentTarget)}
                            >
                                <span className="essd_pic" dangerouslySetInnerHTML={{ __html: doorArt(t.art) }} />
                                <span className="essd_txt">
                                    <strong>{t.title}</strong>
                                    {t.note && <small>{t.note}</small>}
                                    <i className="essd_go">
                                        <EssIcon name="arrow" />
                                    </i>
                                </span>
                            </button>
                        ))}
                    </div>
                </div>
            </section>

            <div className="essd_band" ref={bandRef} aria-hidden="true" dangerouslySetInnerHTML={{ __html: ESSD_SKYLINE }} />
            {touring && (
                <div className="essd_touch" aria-hidden="true">
                    <EssIcon name="hand" />
                    Touch the screen to explore
                </div>
            )}
        </>
    );
};
