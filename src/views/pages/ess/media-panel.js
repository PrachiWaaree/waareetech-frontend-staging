"use client";

import { useEffect, useRef, useState } from "react";
import { getImageURL } from "@/lib";
import { EssIcon } from "./ess-icons";
import { EssLightbox } from "./lightbox";
import { parseLines } from "./utils";

const VIDEO = /\.(mp4|webm|ogv|mov|m4v)(\?|#|$)/i;

// YouTube video id from any usual link: watch?v=, youtu.be/, embed/, shorts/, live/
export const youtubeId = (url = "") => {
    const m = String(url).match(/(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/|v\/)|youtu\.be\/)([\w-]{11})/i);
    return m ? m[1] : "";
};
// the large still has no black bars; older videos may lack it, so fall back to the standard one
const ytThumb = (id) => `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;
const ytFallback = (id) => (e) => {
    const small = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
    if (e.currentTarget.src !== small) e.currentTarget.src = small;
};

// CMS media fields arrive as { src } or as a plain path
export const mediaSrc = (value) => (value && typeof value === "object" ? value.src : value) || "";

// one media item: { title, src, kind: "video" | "image" | "", icon }
export const toMediaItem = (title, value, icon = "photo") => {
    const src = mediaSrc(value).trim();
    const yt = youtubeId(src);
    if (yt) return { title, src, icon, kind: "youtube", yt };
    return { title, src, icon, kind: src ? (VIDEO.test(src) ? "video" : "image") : "" };
};

// gallery textarea: one per line, "icon | caption | media path"
export const parseGallery = (text) =>
    parseLines(text)
        .filter(([, caption]) => caption)
        .map(([icon, caption, path]) => toMediaItem(caption, path, icon || "photo"));

const Thumb = ({ item }) => {
    const src = item.src ? getImageURL(item.src) : "";
    if (item.kind === "youtube") return <img src={ytThumb(item.yt)} onError={ytFallback(item.yt)} alt="" loading="lazy" />;
    if (item.kind === "image") return <img src={src} alt="" loading="lazy" />;
    if (item.kind === "video") return <video src={`${src}#t=0.5`} muted playsInline preload="metadata" />;
    return (
        <span className="ess_media_ph">
            <EssIcon name={item.icon} />
        </span>
    );
};

// Big photo / video with a strip of thumbnails underneath (Experience Centre).
// Videos play inline; the expand button opens the full-screen viewer.
// autoPlay (kiosk screens): the first video starts when its section opens and
// stops when the visitor leaves the section.
// onTime(seconds): YouTube play position, for content that follows the video.
// seekRef.current(seconds): jump the YouTube video (starts it if not playing).
export const EssMediaPanel = ({
    items = [],
    className = "",
    emptyText = "Photo or video to be added",
    autoPlay = false,
    onTime,
    seekRef,
}) => {
    const list = items.filter((i) => i?.title);
    const [current, setCurrent] = useState(0);
    const [playing, setPlaying] = useState(false);
    const [light, setLight] = useState(null);
    const videoRef = useRef(null);
    const wrapRef = useRef(null);
    const frameRef = useRef(null);
    const startAt = useRef(0);
    const duration = useRef(0);
    const [onView, setOnView] = useState(false);
    const key = list.map((i) => i.title + i.src).join("|");
    const tracked = typeof onTime === "function";
    const timeCb = useRef(onTime);
    timeCb.current = onTime;

    // YouTube reports its play position by postMessage once we say we are listening
    useEffect(() => {
        if (!tracked || !playing) return;
        const onMsg = (e) => {
            if (!/^https:\/\/(www\.)?youtube(-nocookie)?\.com$/.test(e.origin)) return;
            if (e.source !== frameRef.current?.contentWindow) return;
            let d;
            try {
                d = typeof e.data === "string" ? JSON.parse(e.data) : e.data;
            } catch {
                return;
            }
            if (typeof d?.info?.duration === "number" && d.info.duration > 0) duration.current = d.info.duration;
            const t = d?.info?.currentTime;
            if (typeof t === "number") timeCb.current?.(t, duration.current);
        };
        window.addEventListener("message", onMsg);
        return () => window.removeEventListener("message", onMsg);
    }, [tracked, playing]);

    const ytSend = (func, args = []) =>
        frameRef.current?.contentWindow?.postMessage(JSON.stringify({ event: "command", func, args }), "*");

    if (seekRef) {
        seekRef.current = (s) => {
            if (playing && frameRef.current) {
                ytSend("seekTo", [s, true]);
                ytSend("playVideo");
                timeCb.current?.(s, duration.current);
            } else {
                startAt.current = Math.floor(s);
                setPlaying(true);
            }
        };
    }

    // is the section holding this panel the one on screen? (display mode marks it ess_view_on)
    useEffect(() => {
        if (!autoPlay) return;
        const section = wrapRef.current?.closest(".ess_section");
        if (!section) return;
        const check = () => setOnView(section.classList.contains("ess_view_on"));
        check();
        const mo = new MutationObserver(check);
        mo.observe(section, { attributes: true, attributeFilter: ["class"] });
        return () => mo.disconnect();
    }, [autoPlay]);

    // start on arrival (and on each new plant / location); stop on leaving
    useEffect(() => {
        if (!autoPlay) return;
        const first = list[0];
        startAt.current = 0;
        timeCb.current?.(0);
        if (!onView || !first) {
            videoRef.current?.pause();
            setPlaying(false);
            return;
        }
        setPlaying(first.kind === "youtube");
        if (first.kind === "video") {
            const t = setTimeout(() => videoRef.current?.play().then(() => setPlaying(true)).catch(() => {}), 300);
            return () => clearTimeout(t);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [autoPlay, onView, key]);

    // a new set of items (another plant or product) starts from the first one
    useEffect(() => {
        setCurrent(0);
        if (!autoPlay) setPlaying(false);
    }, [key, autoPlay]);

    if (!list.length) return null;
    const item = list[Math.min(current, list.length - 1)];
    const src = item.src && item.kind !== "youtube" ? getImageURL(item.src) : "";

    const pick = (i) => {
        setCurrent(i);
        setPlaying(false);
    };

    const play = () => {
        if (item.kind === "youtube") return setPlaying(true);
        const v = videoRef.current;
        if (!v) return;
        v.play().then(() => setPlaying(true)).catch(() => setLight({ title: item.title, video: item.src }));
    };

    return (
        <div className={`ess_media_panel ${className}`} ref={wrapRef}>
            <div className={`ess_media${playing ? " playing" : ""}`}>
                {item.kind === "image" && <img src={src} alt={item.title} />}
                {item.kind === "youtube" && !playing && <img src={ytThumb(item.yt)} onError={ytFallback(item.yt)} alt={item.title} />}
                {item.kind === "youtube" && playing && (
                    <iframe
                        key={item.yt}
                        ref={frameRef}
                        src={`https://www.youtube-nocookie.com/embed/${item.yt}?autoplay=1&rel=0&modestbranding=1&playsinline=1${
                            tracked
                                ? `&enablejsapi=1&origin=${encodeURIComponent(window.location.origin)}${startAt.current ? `&start=${startAt.current}` : ""}`
                                : ""
                        }`}
                        onLoad={
                            tracked
                                ? (e) => {
                                      const w = e.currentTarget.contentWindow;
                                      const hello = () => w?.postMessage(JSON.stringify({ event: "listening", id: 1, channel: "widget" }), "*");
                                      hello();
                                      setTimeout(hello, 800);
                                      setTimeout(hello, 2000);
                                  }
                                : undefined
                        }
                        title={item.title}
                        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                        allowFullScreen
                    />
                )}
                {item.kind === "video" && (
                    <video
                        key={src}
                        ref={videoRef}
                        src={`${src}#t=0.5`}
                        playsInline
                        preload="metadata"
                        controls={playing}
                        onEnded={() => setPlaying(false)}
                    />
                )}
                {!item.kind && (
                    <span className="ess_media_ph">
                        <EssIcon name={item.icon} />
                        <small>{emptyText}</small>
                    </span>
                )}
                {(item.kind === "video" || item.kind === "youtube") && !playing && (
                    <button type="button" className="ess_media_play" aria-label={`Play ${item.title}`} onClick={play}>
                        <EssIcon name="play" />
                    </button>
                )}
                {!playing && (
                    <span className="ess_media_cap">
                        <b>{item.title}</b>
                    </span>
                )}
                {(item.kind === "image" || item.kind === "video") && (
                    <button
                        type="button"
                        className="ess_media_expand"
                        aria-label="Open full screen"
                        onClick={() => {
                            videoRef.current?.pause();
                            setPlaying(false);
                            setLight(item.kind === "video" ? { title: item.title, video: item.src } : { title: item.title, image: item.src });
                        }}
                    >
                        <EssIcon name="expand" />
                    </button>
                )}
            </div>

            {list.length > 1 && (
                <div className="ess_thumbs" style={{ "--n": Math.min(list.length, 6) }}>
                    {list.map((m, i) => (
                        <button type="button" key={i} aria-pressed={i === current} onClick={() => pick(i)}>
                            <Thumb item={m} />
                            {(m.kind === "video" || m.kind === "youtube") && (
                                <i className="ess_thumb_vi">
                                    <EssIcon name="play" />
                                </i>
                            )}
                            <span>{m.title}</span>
                        </button>
                    ))}
                </div>
            )}
            <EssLightbox item={light} onClose={() => setLight(null)} />
        </div>
    );
};
