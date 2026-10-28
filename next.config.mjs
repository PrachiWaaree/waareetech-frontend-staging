/** @type {import('next').NextConfig} */

const SITE_URL = process.env.SITE_URL || "";
const NEXT_PUBLIC_SITE_URL_CSP = process.env.NEXT_PUBLIC_SITE_URL_CSP || "";
const NEXT_PUBLIC_API_URL = process.env.NEXT_PUBLIC_API_URL || "https://api.waareetech.com";
const isDev = process.env.NODE_ENV !== "production";
const DEV_EVAL = isDev ? "'unsafe-eval'" : "";

// Safely extract hostname for image remote patterns
let IMAGE_HOSTNAME = "api.waareetech.com";
try {
    if (NEXT_PUBLIC_API_URL) {
        IMAGE_HOSTNAME = new URL(NEXT_PUBLIC_API_URL).hostname;
    }
} catch (e) {
    IMAGE_HOSTNAME = NEXT_PUBLIC_API_URL.replace(/https?:\/\//, "").split("/")[0] || "api.waareetech.com";
}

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
              https://s3.tradingview.com
              https://www.tradingview.com
              https://*.tradingview.com
              https://www.tradingview-widget.com
              ${DEV_EVAL}
              ${NEXT_PUBLIC_SITE_URL_CSP};


            script-src-elem 'self' 'unsafe-inline'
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
                https://s3.tradingview.com
                https://www.tradingview.com
                https://*.tradingview.com
                https://www.tradingview-widget.com
                ${NEXT_PUBLIC_SITE_URL_CSP};

            script-src-attr 'none';

            style-src 'self' 'unsafe-inline'
                https://*.youtube.com
                https://www.youtube.com
                https://fonts.googleapis.com
                https://*.tradingview.com
                ${NEXT_PUBLIC_SITE_URL_CSP};

            img-src 'self' data: https:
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
                https://www.tradingview.com
                https://s3.tradingview.com
                https://*.tradingview.com
                https://www.tradingview-widget.com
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
                https://www.tradingview.com
                https://*.tradingview.com
                https://www.tradingview-widget.com
                
                https://*.waareetech.com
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
    ...(!isDev
        ? [
              {
                  key: "Strict-Transport-Security",
                  value: "max-age=63072000; includeSubDomains; preload",
              },
          ]
        : []),
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    {
        key: "Permissions-Policy",
        value: "camera=(), microphone=(), geolocation=()",
    },
    { key: "X-XSS-Protection", value: "1; mode=block" },
    // Cross-Origin-Embedder-Policy removed: "require-corp" blocks third-party
    // widgets (e.g. TradingView) that do not send CORP headers.
    { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
    { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
    { key: "X-Permitted-Cross-Domain-Policies", value: "none" },
];

const nextConfig = {
    reactStrictMode: false, // Keep match with original Tech CMS configuration
    poweredByHeader: false,
    trailingSlash: true,
    productionBrowserSourceMaps: false, // VAPT CWE-540: do not ship source maps to browsers
    
    serverExternalPackages: [],
    
    compiler: {
        // Remove console logs in production
        removeConsole: !isDev && {
            exclude: ['error', 'warn'],
        },
        // Emotion styled components optimization
        emotion: {
            sourceMap: isDev,
            autoLabel: 'dev-only',
            labelFormat: '[local]',
        },
    },
    
    // Image optimization
    images: {
        remotePatterns: [
            {
                protocol: "https",
                hostname: IMAGE_HOSTNAME,
                pathname: "/**",
            },
            {
                protocol: "https",
                hostname: "*.waareetech.com",
                pathname: "/**",
            },
            {
                protocol: "https",
                hostname: "*.waareertl.com",
                pathname: "/**",
            },
            {
                protocol: "https",
                hostname: "*.devdevelopment.co.in",
                pathname: "/**",
            },
        ],
        // Optimize image loading
        formats: ['image/avif', 'image/webp'],
        deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
        imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
        minimumCacheTTL: 60 * 60 * 24 * 30, // 30 days
    },
    
    // Code splitting and bundle optimization
    experimental: {
        // Optimize bundle splitting
        optimizeCss: true,
    },
    
    // Webpack optimizations
    webpack: (config, { dev, isServer }) => {
        // Optimize chunk splitting
        if (!dev && !isServer) {
            config.optimization.splitChunks = {
                chunks: 'all',
                minSize: 20000,
                maxSize: 70000,
                minChunks: 1,
                maxAsyncRequests: 30,
                maxInitialRequests: 30,
                cacheGroups: {
                    default: false,
                    vendors: false,
                    framework: {
                        chunks: 'all',
                        name: 'framework',
                        test: /(?<!node_modules.*)[\\/]node_modules[\\/](react|react-dom|next)[\\/]/,
                        priority: 40,
                        enforce: true,
                    },
                    lib: {
                        test: /[\\/]node_modules[\\/]/,
                        name(module) {
                            if (!module.context) return 'lib.other';
                            const match = module.context.match(/[\\/]node_modules[\\/](.*?)([\\/]|$)/);
                            if (!match) return 'lib.other';
                            const packageName = match[1];
                            return `lib.${packageName.replace('@', '')}`;
                        },
                        priority: 30,
                        minChunks: 1,
                        reuseExistingChunk: true,
                    },
                    commons: {
                        name: 'commons',
                        minChunks: 2,
                        priority: 20,
                    },
                    shared: {
                        name: 'shared',
                        minChunks: 2,
                        priority: 10,
                        reuseExistingChunk: true,
                    },
                },
            };
        }
        
        return config;
    },
    
    // Rewrites for proxying backend requests
    async rewrites() {
        return [
            {
                source: "/upload/:path*",
                destination: `${NEXT_PUBLIC_API_URL}/upload/:path*`,
            },
            {
                source: "/api/:path*",
                destination: `${NEXT_PUBLIC_API_URL}/api/:path*`,
            },
        ];
    },

    // Redirects
    async redirects() {
        return [
            {
                source: "/investor",
                destination: "/investors/corporate-announcements",
                permanent: true,
            },
            {
                source: "/investor/:path*",
                destination: "/investors/:path*",
                permanent: true,
            },
            {
                source: "/investor-relations",
                destination: "/investors/corporate-announcements",
                permanent: true,
            },
            {
                source: "/investor-relations/:path*",
                destination: "/investors/:path*",
                permanent: true,
            },
            {
                source: "/investors",
                destination: "/investors/corporate-announcements",
                permanent: true,
            },
            {
                source: "/blog",
                destination: "/blogs",
                permanent: true,
            },
            {
                source: "/contact-us",
                destination: "/enquiry",
                permanent: true,
            },
            {
                source: "/root",
                destination: "/",
                permanent: true,
            },
        ];
    },
    
    // Security headers
    async headers() {
        return [
            {
                source: "/((?!_next|static|favicon.ico|waaree_logo.webp|llms-content.txt).*)",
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
                source: "/:all*(png|jpg|jpeg|webp|avif|gif|ico|svg|txt)",
                headers: [
                    {
                        key: "Cache-Control",
                        value: "public, max-age=31536000, immutable",
                    },
                ],
            },
            {
                // robots.txt must not be cached for a year like other .txt
                // files, or edits never reach browsers/crawlers/the CDN.
                // Listed after the rule above so it overrides it.
                source: "/robots.txt",
                headers: [
                    {
                        key: "Cache-Control",
                        value: "public, max-age=3600, must-revalidate",
                    },
                ],
            },
            {
                // Cache proxied backend media (images & videos) for 30 days
                source: "/upload/:path*",
                headers: [
                    {
                        key: "Cache-Control",
                        value: "public, max-age=2592000, stale-while-revalidate=86400",
                    },
                ],
            },
            {
                // Cache video files
                source: "/:all*(mp4|webm|ogg|mpeg|mov)",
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
    
    // Compression
    compress: true,
    
    // Static optimization
    staticPageGenerationTimeout: 60,
};

export default nextConfig;
