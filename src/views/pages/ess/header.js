"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { getImageURL } from "@/lib";
import { EssIcon } from "./ess-icons";
import { EssArtDefs } from "./ess-art";
import { asList, parseLines, toAnchor } from "./utils";

const THEME_KEY = "ess-theme";

// Microsite header (replaces the main site header on this page).
// The page works like an app: the window stays fixed and the menu swaps which
// section ("view") is shown, using the URL hash (#ess-products) so Back works.
// CMS: { logo, logo_url, title, subtitle, groups: [{ title, items }] }
// items: one per line, "icon | label | anchor", e.g. "box | Products | ess-products"
export const EssHeader = ({ data = {}, slug = "ess_header" }) => {
    const { logo, logo_url = "/", title = "", subtitle = "" } = data;
    const groups = useMemo(
        () =>
            asList(data?.groups)
                .filter((g) => g?.title)
                .map((g) => ({
                    title: g.title,
                    items: parseLines(g.items)
                        .map(([icon, label, anchor]) => ({ icon, label, anchor: toAnchor(anchor) }))
                        .filter((i) => i.label && i.anchor),
                })),
        [data?.groups]
    );
    const [activeAnchor, setActiveAnchor] = useState("");
    const [openGroup, setOpenGroup] = useState(-1);
    const [dark, setDark] = useState(false);
    const headerRef = useRef(null);
    const logoSrc = logo?.src ? getImageURL(logo.src) : "";

    // remembered theme choice (optional; page works without storage)
    useEffect(() => {
        let saved = null;
        try {
            saved = localStorage.getItem(THEME_KEY);
        } catch {}
        setDark(saved === "dark");
        return () => document.documentElement.removeAttribute("data-ess-theme");
    }, []);

    useEffect(() => {
        if (dark) document.documentElement.setAttribute("data-ess-theme", "dark");
        else document.documentElement.removeAttribute("data-ess-theme");
    }, [dark]);

    const toggleTheme = () => {
        const next = !dark;
        setDark(next);
        try {
            localStorage.setItem(THEME_KEY, next ? "dark" : "light");
        } catch {}
    };

    // app mode: fixed window, one view at a time (see .ess-app in the stylesheet)
    useEffect(() => {
        const root = document.documentElement;
        root.classList.add("ess-app");
        const header = headerRef.current;
        const footer = document.querySelector(".ess_footer");
        const measure = () => {
            root.style.setProperty("--ess-head-h", `${header?.offsetHeight || 0}px`);
            root.style.setProperty("--ess-foot-h", `${footer?.offsetHeight || 0}px`);
        };
        measure();
        const observer = new ResizeObserver(measure);
        [header, footer].filter(Boolean).forEach((el) => observer.observe(el));
        return () => {
            observer.disconnect();
            root.classList.remove("ess-app");
        };
    }, []);

    // the URL hash picks the view; anything unknown shows the first (home) view
    useEffect(() => {
        const sync = () => {
            const hash = toAnchor(decodeURIComponent(window.location.hash));
            const target = hash ? document.getElementById(hash) : null;
            const isView = !!target && target.classList.contains("ess_section");
            setActiveAnchor(isView ? hash : document.querySelector(".ess_section[id]")?.id || "");
        };
        sync();
        window.addEventListener("hashchange", sync);
        return () => window.removeEventListener("hashchange", sync);
    }, []);

    useEffect(() => {
        if (!activeAnchor) return;
        document.querySelectorAll(".ess_section[id]").forEach((section) => {
            const on = section.id === activeAnchor;
            section.classList.toggle("ess_view_on", on);
            if (on) section.scrollTop = 0;
        });
        setOpenGroup(groups.findIndex((g) => g.items.some((i) => i.anchor === activeAnchor)));
        const pill = headerRef.current?.querySelector(`[data-anchor="${activeAnchor}"]`);
        pill?.scrollIntoView({ block: "nearest", inline: "center" });
    }, [activeAnchor, groups]);

    const showView = (anchor) => {
        if (anchor && window.location.hash !== `#${anchor}`) window.location.hash = anchor;
    };

    const onItem = (e, anchor) => {
        e.preventDefault();
        showView(anchor);
    };

    const onGroup = (idx) => {
        setOpenGroup(idx);
        showView(groups[idx]?.items.find((i) => document.getElementById(i.anchor))?.anchor);
    };

    const goHome = () => {
        const home = document.querySelector(".ess_section[id]")?.id;
        if (home) showView(home);
    };

    const current = groups[openGroup];

    return (
        <header className="ess_header" ref={headerRef} data-slug={slug}>
            <EssArtDefs />
            <div className="custom-container ess_header_bar">
                <a className="ess_brand" href={logo_url || "/"}>
                    {logoSrc ? <img src={logoSrc} alt={logo?.alt || "Waaree Tech"} /> : <b>Waaree Tech</b>}
                    {(title || subtitle) && (
                        <span className="ess_brand_text">
                            {title && <b>{title}</b>}
                            {subtitle && <small>{subtitle}</small>}
                        </span>
                    )}
                </a>

                {groups.length > 0 && (
                    <nav className="ess_groups" aria-label="Page sections">
                        {groups.map((g, idx) => (
                            <button key={idx} aria-pressed={idx === openGroup} onClick={() => onGroup(idx)}>
                                {g.title}
                            </button>
                        ))}
                    </nav>
                )}

                <div className="ess_header_tools">
                    <button
                        className="ess_round_btn"
                        aria-label="Home"
                        onClick={goHome}
                    >
                        <EssIcon name="home" />
                    </button>
                    <button
                        className="ess_round_btn"
                        aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
                        aria-pressed={dark}
                        onClick={toggleTheme}
                    >
                        <EssIcon name={dark ? "sun" : "moon"} />
                    </button>
                </div>
            </div>

            {current?.items?.length > 0 && (
                <div className="ess_subnav">
                    <div className="custom-container">
                        <ul>
                            {current.items.map((item, idx) => (
                                <li key={idx}>
                                    <a
                                        href={`#${item.anchor}`}
                                        data-anchor={item.anchor}
                                        aria-current={activeAnchor === item.anchor ? "true" : undefined}
                                        onClick={(e) => onItem(e, item.anchor)}
                                    >
                                        <EssIcon name={item.icon} />
                                        <span>{item.label}</span>
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            )}
        </header>
    );
};
