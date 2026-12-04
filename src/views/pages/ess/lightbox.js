"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { getImageURL } from "@/lib";

// Simple photo / video viewer. item: { title, image, video }
// Rendered into <body> so it sits above the fixed microsite header.
export const EssLightbox = ({ item, onClose }) => {
    useEffect(() => {
        if (!item) return;
        const onKey = (e) => e.key === "Escape" && onClose();
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [item, onClose]);

    if (!item || typeof document === "undefined") return null;
    const src = item.image ? getImageURL(item.image) : "";
    const video = item.video ? getImageURL(item.video) : "";

    return createPortal(
        <div className="ess_lightbox" role="dialog" aria-modal="true" aria-label={item.title} onClick={onClose}>
            <div className="ess_lightbox_box" onClick={(e) => e.stopPropagation()}>
                <button type="button" className="ess_lightbox_close" aria-label="Close" onClick={onClose}>
                    ×
                </button>
                {video ? (
                    <video src={video} controls autoPlay playsInline />
                ) : src ? (
                    <img src={src} alt={item.title} />
                ) : (
                    <p className="ess_lightbox_empty">{item.title}: to be added</p>
                )}
                {item.title && <h4>{item.title}</h4>}
            </div>
        </div>,
        document.body
    );
};
