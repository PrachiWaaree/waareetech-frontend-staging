// JSON-LD structured data provided by the SEO team (Oct 2026), same pattern as
// waaree.com's src/config/schema.js. CMS-entered JSON-LD is stripped by the
// script sanitizer, so site-wide schema lives here.
// - Organization + WebSite: every page (src/app/layout.js <head>)
// - LocalBusiness: homepage only (src/app/page.js)

export const ORGANIZATION_SCHEMA = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": "https://waareetech.com/#organization",
    name: "Waaree Technologies Limited",
    alternateName: "Waaree Tech",
    url: "https://waareetech.com/",
    logo: {
        "@type": "ImageObject",
        url: "https://waareetech.com/upload/media/waaree_tech_logo_1757047644.webp",
    },
    description:
        "Waaree Technologies Limited provides energy storage solutions, including battery energy storage systems, lithium-ion batteries, and battery solutions for electric mobility, telecom, and UPS applications.",
    email: "waaree@waareetech.com",
    telephone: "+91-22-6644-4444",
    address: {
        "@type": "PostalAddress",
        streetAddress:
            "602, Western Edge I, Western Express Highway, Borivali East",
        addressLocality: "Mumbai",
        addressRegion: "Maharashtra",
        postalCode: "400066",
        addressCountry: "IN",
    },
    identifier: {
        "@type": "PropertyValue",
        propertyID: "CIN",
        value: "L74110MH2013PLC244911",
    },
    contactPoint: {
        "@type": "ContactPoint",
        telephone: "+91-22-6644-4444",
        email: "waaree@waareetech.com",
        contactType: "customer service",
        areaServed: "IN",
        availableLanguage: "English",
    },
    parentOrganization: {
        "@type": "Organization",
        name: "Waaree Group",
    },
};

export const WEBSITE_SCHEMA = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": "https://waareetech.com/#website",
    name: "Waaree Technologies Limited",
    alternateName: "Waaree Tech",
    url: "https://waareetech.com/",
    inLanguage: "en",
    publisher: {
        "@type": "Organization",
        "@id": "https://waareetech.com/#organization",
    },
};

export const LOCAL_BUSINESS_SCHEMA = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": "https://waareetech.com/#localbusiness",
    name: "Waaree Technologies Limited",
    alternateName: "Waaree Tech",
    url: "https://waareetech.com/",
    logo: {
        "@type": "ImageObject",
        url: "https://waareetech.com/upload/media/waaree_tech_logo_1757047644.webp",
    },
    description:
        "Waaree Technologies Limited provides lithium-ion battery and energy storage solutions for residential, commercial, industrial, electric mobility, telecom, and utility-scale applications.",
    telephone: "+91-22-6644-4444",
    email: "waaree@waareetech.com",
    address: {
        "@type": "PostalAddress",
        streetAddress:
            "602, Western Edge I, Western Express Highway, Borivali East",
        addressLocality: "Mumbai",
        addressRegion: "Maharashtra",
        postalCode: "400066",
        addressCountry: "IN",
    },
    hasMap: "https://maps.app.goo.gl/pVs8c2p2MEeiUYuZ8",
    openingHoursSpecification: [
        {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: [
                "https://schema.org/Monday",
                "https://schema.org/Tuesday",
                "https://schema.org/Wednesday",
                "https://schema.org/Thursday",
                "https://schema.org/Friday",
                "https://schema.org/Saturday",
            ],
            opens: "09:00",
            closes: "18:00",
        },
    ],
    identifier: {
        "@type": "PropertyValue",
        propertyID: "CIN",
        value: "L74110MH2013PLC244911",
    },
    contactPoint: {
        "@type": "ContactPoint",
        telephone: "+91-22-6644-4444",
        email: "waaree@waareetech.com",
        contactType: "general enquiries",
        availableLanguage: "English",
    },
};

// Serialise for a <script type="application/ld+json"> tag ("<" escaped so the
// JSON can never close the script element early).
export const toJsonLd = (schema) =>
    JSON.stringify(schema).replace(/</g, "\\u003c");
