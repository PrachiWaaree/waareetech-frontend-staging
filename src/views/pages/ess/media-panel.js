"use client";

import { useEffect, useRef, useState } from "react";
import { getImageURL } from "@/lib";
import { EssIcon } from "./ess-icons";
import { EssLightbox } from "./lightbox";
import { parseLines } from "./utils";

const VIDEO = /\.(mp4|webm|ogv|mov|m4v)(\?|#|$)/i;

// CMS media fields arrive as { src } or as a plain path
export const mediaSrc = (value) => (value && typeof value === "object" ? value.src : value) || "";

// one media item: { title, src, kind: "video" | "image" | "", icon }
export const toMediaItem = (title, value, icon = "photo") => {
    const src = mediaSrc(value);
    return { title, src, icon, kind: src ? (VIDEO.test(src) ? "video" : "image") : "" };
};

// gallery textarea: one per line, "icon | caption | media path"
export const parseGallery = (text) =>
    parseLines(text)
        .filter(([, caption]) => caption)
        .map(([icon, caption, path]) => toMediaItem(caption, path, icon || "photo"));

const Thumb = ({ item }) => {
    const src = item.src ? getImageURL(item.src) : "";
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
export const EssMediaPanel = ({ items = [], className = "", emptyText = "Photo or video to be added" }) => {
    const list = items.filter((i) => i?.title);
    const [current, setCurrent] = useState(0);
    const [playing, setPlaying] = useState(false);
    const [light, setLight] = useState(null);
    const videoRef = useRef(null);
    const key = list.map((i) => i.title + i.src).join("|");

    // a new set of items (another plant or product) starts from the first one
    useEffect(() => {
        setCurrent(0);
        setPlaying(false);
    }, [key]);

    if (!list.length) return null;
    const item = list[Math.min(current, list.length - 1)];
    const src = item.src ? getImageURL(item.src) : "";

    const pick = (i) => {
        setCurrent(i);
        setPlaying(false);
    };

    const play = () => {
        const v = videoRef.current;
        if (!v) return;
        v.play().then(() => setPlaying(true)).catch(() => setLight({ title: item.title, video: item.src }));
    };

    return (
        <div className={`ess_media_panel ${className}`}>
            <div className={`ess_media${playing ? " playing" : ""}`}>
                {item.kind === "image" && <img src={src} alt={item.title} />}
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
                {item.kind === "video" && !playing && (
                    <button type="button" className="ess_media_play" aria-label={`Play ${item.title}`} onClick={play}>
                        <EssIcon name="play" />
                    </button>
                )}
                {!playing && (
                    <span className="ess_media_cap">
                        <b>{item.title}</b>
                    </span>
                )}
                {item.kind && (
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
                            {m.kind === "video" && (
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
