// Canonical host for <link rel="canonical">. Non-www, as specified in the
// SEO audit sheet (Oct 2026). Change here if the preferred domain changes.
export const CANONICAL_BASE_URL = "https://waareetech.com";

// Self-referencing canonical URL for a catch-all slug array. The homepage
// slugs ("root" / "new-home") map to "/". Paths always end with "/" to match
// next.config trailingSlash: true.
export const buildCanonicalUrl = (slug = []) => {
    const segments = (Array.isArray(slug) ? slug : [])
        .map((segment) => {
            try {
                return decodeURIComponent(String(segment));
            } catch {
                return String(segment);
            }
        })
        .filter(Boolean);

    const isHome =
        segments.length === 0 ||
        (segments.length === 1 && ["root", "new-home"].includes(segments[0]));

    const path = isHome ? "/" : `/${segments.join("/")}/`;

    return `${CANONICAL_BASE_URL}${encodeURI(path)}`;
};
