import "swiper/css";
import "swiper/css/grid";
import "swiper/css/bundle";
import "react-datepicker/dist/react-datepicker.css";
import "react-lite-youtube-embed/dist/LiteYouTubeEmbed.css";

import "@/styles/common/custom-style.css";
import "@/styles/home-page.css";
import "@/styles/event-listing.css";
import "@/styles/leadership-page.css";
import "@/styles/about-page.css";
import "@/styles/awards-page.css";
import "@/styles/our-office.css";
import "@/styles/case-studies-page.css";
import "@/styles/waree-energy-page.css";
import "@/styles/product-listing-page.css";
import "@/styles/waree-foundation-page.css";
import "@/styles/epc-solution.css";
import "@/styles/blog-listing.css";
import "@/styles/blog-detail.css";
import "@/styles/media.css";
import "@/styles/download-centre.css";
import "@/styles/enquiry-page.css";
import "@/styles/solar-calculator.css";
import "@/styles/case-study-detail-page.css";
import "@/styles/investor-relations.css";
import "@/styles/esg.css";
import "@/styles/csr.css";
import "@/styles/life-waaree-page.css";
import "@/styles/partner-page.css";
import "@/styles/product-detail.css";
import "@/styles/career-page.css";
import "@/styles/slider.css";
import "@/styles/our-client.css";
import "@/styles/why-rtl.css";
import "@/styles/our-project.css";
import "@/styles/grievance.css";
import "@/styles/solution-details.css";
import "@/styles/hide-show.css";
import "@/styles/ess-experience-centre.css";
import "@/styles/ess-display.css";
import { primaryFont } from "@/theme";
import { getMetaData, getMetaDetailsAPI } from "@/lib";
import { parseCmsScriptsSafely } from "@/lib/script-sanitizer";
import { buildCanonicalUrl } from "@/config/canonical";
import { ORGANIZATION_SCHEMA, WEBSITE_SCHEMA, toJsonLd } from "@/config/schema";

export async function generateMetadata() {
    const meta = await getMetaData(["root"]);
    return {
        ...meta,
        alternates: { canonical: buildCanonicalUrl([]) },
        robots: {
            index: process.env.NEXT_PUBLIC_ROBOTS_INDEX === "true",
            follow: process.env.NEXT_PUBLIC_ROBOTS_FOLLOW === "true",
        },
    };
}

export default async function RootLayout({ children }) {
    const response = await getMetaDetailsAPI(["root"]);

    const {
        global_header_script,
        page_header_script,
        global_body_script,
        global_footer_script,
        page_footer_script,
    } = response?.data || {};

    return (
        <html lang="en" suppressHydrationWarning>
            <head>
                {/* Google Tag Manager: plain <script> (not next/script) so the
                    standard snippet is server-rendered as-is, first in <head> */}
                <script
                    dangerouslySetInnerHTML={{
                        __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-KTJHSP9K');`,
                    }}
                />
                {/* End Google Tag Manager */}

                {/* Preconnect to Google Fonts to reduce font latency */}
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />

                <meta
                    name="google-site-verification"
                    content="HzzdTsJXuBpa9duZjJPa_un9GVqhIG-eHh7DAbfSP7A"
                />

                {/* Site-wide schema (src/config/schema.js), as on waaree.com */}
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{
                        __html: toJsonLd([ORGANIZATION_SCHEMA, WEBSITE_SCHEMA]),
                    }}
                />

                {/* CMS header scripts belong in <head> */}
                {!!global_header_script &&
                    parseCmsScriptsSafely(global_header_script)}
                {!!page_header_script &&
                    parseCmsScriptsSafely(page_header_script)}
            </head>

            <body
                suppressHydrationWarning
                className={`${primaryFont.className} antialiased`}
            >
                {/* Google Tag Manager (noscript) */}
                <noscript>
                    <iframe
                        src="https://www.googletagmanager.com/ns.html?id=GTM-KTJHSP9K"
                        height="0"
                        width="0"
                        style={{ display: "none", visibility: "hidden" }}
                    />
                </noscript>
                {/* End Google Tag Manager (noscript) */}

                {!!global_body_script &&
                    parseCmsScriptsSafely(global_body_script)}
                {children}

                {!!global_footer_script &&
                    parseCmsScriptsSafely(global_footer_script)}
                {!!page_footer_script &&
                    parseCmsScriptsSafely(page_footer_script)}
            </body>
        </html>
    );
}
