import parse from "html-react-parser";

export const sanitizeCmsScripts = (rawScript = "") => {
    if (!rawScript || typeof rawScript !== "string") {
        return "";
    }

    const trimmed = rawScript.trim();

    // Check if the entire rawScript itself is a JSON/JSON-LD string (with or without brackets)
    if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
        try {
            JSON.parse(trimmed);
            return ""; // Strip all valid JSON strings from HTML parsing as they render as raw text
        } catch (e) {
            // Fallback to regex check for malformed JSON-LD structure
            if (/"@context"\s*:/.test(trimmed) || /"@type"\s*:/.test(trimmed)) {
                return "";
            }
        }
    }

    return rawScript
        .replace(/<!DOCTYPE[^>]*>/gi, "")
        .replace(/<\/?html[^>]*>/gi, "")
        .replace(/<\/?head[^>]*>/gi, "")
        .replace(/<\/?body[^>]*>/gi, "")
        .replace(/<title[\s\S]*?<\/title>/gi, "")
        .replace(/<meta[^>]*>/gi, "")
        .replace(/<link([^>]+)?rel=["']?(?:icon|apple-touch-icon|canonical)[^>]*>/gi, "")
        .replace(
            /<script\b([^>]*)>([\s\S]*?)<\/script>/gi,
            (fullMatch, attrs = "", body = "") => {
                const rawAttrs = String(attrs || "");
                const trimmedBody = String(body || "").trim();
                const isJsonLikeBody =
                    (trimmedBody.startsWith("{") || trimmedBody.startsWith("[")) &&
                    (/"@context"\s*:/.test(trimmedBody) || /"@type"\s*:/.test(trimmedBody));
                const hasBrokenType = /\btype\s*=\s*(["'])\1/i.test(rawAttrs);
                const hasBrokenApplication = /\bapplication\s*=\s*(["'])\1/i.test(rawAttrs);
                const hasJsonLdType =
                    /\btype\s*=\s*["']?application\/ld\+json["']?/i.test(rawAttrs);

                // Safe mode: strip CMS-provided JSON/JSON-LD scripts entirely.
                // They have caused recurring parse + hydration errors in production.
                if (
                    hasJsonLdType ||
                    hasBrokenType ||
                    hasBrokenApplication ||
                    isJsonLikeBody
                ) {
                    return "";
                }

                return fullMatch;
            },
        );
};

export const parseCmsScriptsSafely = (rawScript = "") => {
    const sanitizedScript = sanitizeCmsScripts(rawScript);

    if (!sanitizedScript) {
        return null;
    }

    try {
        return parse(sanitizedScript);
    } catch (error) {
        return null;
    }
};
