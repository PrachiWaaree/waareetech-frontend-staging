/** @type {import('next').NextConfig} */

const SITE_URL = process.env.SITE_URL || "";
const NEXT_PUBLIC_SITE_URL_CSP = process.env.NEXT_PUBLIC_SITE_URL_CSP || "";
const NEXT_PUBLIC_API_URL = process.env.NEXT_PUBLIC_API_URL || "";
const isDev = process.env.NODE_ENV !== "production";
const DEV_EVAL = isDev ? "'unsafe-eval'" : "";
const IMAGE_HOSTNAME = process.env.NEXT_PUBLIC_API_URL || "welapi.waaree.com";

const securityHeaders = [
    {
        key: "Content-Security-Policy",
        value: `
            default-src 'self';

            script-src 'self'
              https://www.google-analytics.com
              https://www.clarity.ms
              https://scripts.clarity.ms
              https://*.youtube.com
              https://www.youtube.com
              https://s.ytimg.com
              https://www.google.com
              https://*.gstatic.com
              https://maps.googleapis.com
              https://maps.gstatic.com
              https://www.googletagmanager.com
              ${DEV_EVAL}
              ${NEXT_PUBLIC_SITE_URL_CSP};


            script-src-elem 'self' 'unsafe-inline' 'unsafe-eval'
                https://www.google-analytics.com
                https://www.clarity.ms
                https://scripts.clarity.ms
                https://*.youtube.com
                https://www.youtube.com
                https://s.ytimg.com
                https://www.google.com
                https://*.gstatic.com
                https://maps.googleapis.com
                https://maps.gstatic.com
                https://www.googletagmanager.com
                https://www.google-analytics.com
                ${NEXT_PUBLIC_SITE_URL_CSP};

            script-src-attr 'none';

            style-src 'self' 'unsafe-inline'
                https://*.youtube.com
                https://www.youtube.com
                https://fonts.googleapis.com
                ${NEXT_PUBLIC_SITE_URL_CSP};

            img-src 'self' data: https: http:
                https://maps.gstatic.com
                https://maps.googleapis.com
                ${NEXT_PUBLIC_SITE_URL_CSP};

            font-src 'self' data: https://fonts.gstatic.com ${NEXT_PUBLIC_SITE_URL_CSP};

            frame-src
                https://*.youtube.com
                https://youtu.be
                https://www.youtube.com
                https://www.youtube-nocookie.com
                https://player.vimeo.com
                https://www.google.com
                ${NEXT_PUBLIC_SITE_URL_CSP};

            connect-src 'self'
                https://*.youtube.com
                https://www.youtube.com
                https://*.googlevideo.com
                ${SITE_URL}
                ${NEXT_PUBLIC_API_URL}
                ${NEXT_PUBLIC_SITE_URL_CSP}
                https://maps.googleapis.com
                https://www.google-analytics.com
                https://www.googletagmanager.com
                https://analytics.google.com
                https://*.analytics.google.com
                https://stats.g.doubleclick.net
                https://*.doubleclick.net
                https://*.clarity.ms
                https://n.clarity.ms
                https://c.bing.com
                https://api.waaree.com
                https://*.waaree.com
                ${NEXT_PUBLIC_SITE_URL_CSP};

            media-src 'self'
                https://*.youtube.com
                https://www.youtube.com
                https://*.googlevideo.com
                ${SITE_URL}
                ${NEXT_PUBLIC_SITE_URL_CSP}
                blob: data:
                ${NEXT_PUBLIC_SITE_URL_CSP};

            worker-src 'self' blob:;
            child-src 'self' blob:
                https://*.youtube.com
                https://www.youtube.com
                ${NEXT_PUBLIC_SITE_URL_CSP};

            object-src 'none';
            base-uri 'self';
            form-action 'self';
            frame-ancestors 'none';
        `.replace(/\s+/g, " "),
    },

    { key: "X-Frame-Options", value: "DENY" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    {
        key: "Strict-Transport-Security",
        value: "max-age=63072000; includeSubDomains; preload",
    },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    {
        key: "Permissions-Policy",
        value: "camera=(), microphone=(), geolocation=()",
    },
    {
        key: "Cross-Origin-Resource-Policy",
        value: "cross-origin",
    },
    {
        key: "Cross-Origin-Embedder-Policy",
        value: "unsafe-none",
    },
    {
        key: "Cross-Origin-Opener-Policy",
        value: "same-origin",
    },
    {
        key: "X-Permitted-Cross-Domain-Policies",
        value: "none",
    },
    { key: "X-XSS-Protection", value: "1; mode=block" },
];

const nextConfig = {
    reactStrictMode: false,
    poweredByHeader: false,
    productionBrowserSourceMaps: true,
    modularizeImports: {},
    trailingSlash: true,

    eslint: {
        ignoreDuringBuilds: true,
    },

    images: {
        remotePatterns: [
            {
                protocol: "https",
                hostname: IMAGE_HOSTNAME,
                pathname: "/**",
            },
        ],
    },

    async headers() {
        return [
            {
                source: "/(.*)",
                headers: securityHeaders,
            },
            {
                source: "/_next/static/(.*)",
                headers: [
                    {
                        key: "Cache-Control",
                        value: "public, max-age=31536000, immutable",
                    },
                ],
            },
            {
                source: "/:all*(png|jpg|jpeg|webp|avif|gif|ico|svg)",
                headers: [
                    {
                        key: "Cache-Control",
                        value: "public, max-age=31536000, immutable",
                    },
                ],
            },
            {
                source: "/:all*(woff|woff2|ttf|otf)",
                headers: [
                    {
                        key: "Cache-Control",
                        value: "public, max-age=31536000, immutable",
                    },
                ],
            },
            {
                source: "/_next/image(.*)",
                headers: [
                    {
                        key: "Cache-Control",
                        value: "public, max-age=31536000, immutable",
                    },
                ],
            },
        ];
    },
};

export default nextConfig;
