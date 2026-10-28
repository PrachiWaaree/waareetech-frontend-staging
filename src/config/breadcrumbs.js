// BreadcrumbList JSON-LD per page, exactly as provided in the SEO audit sheet
// ("breadcrumb schema" tab, Oct 2026). Keyed by URL path (trailing slash).
// Rendered server-side by src/app/[...slug]/layout.js. To add a page, add an
// entry with the path and its breadcrumb items (name + full canonical URL).

const crumbs = (...items) => ({
    "@context": "https://schema.org/",
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, item], index) => ({
        "@type": "ListItem",
        position: index + 1,
        name,
        item,
    })),
});

export const BREADCRUMB_SCHEMAS = {
    "/about-us/": crumbs(
        ["HomePage", "https://waareetech.com/"],
        ["About Us", "https://waareetech.com/about-us/"],
    ),
    "/waaree-leadership-team/": crumbs(
        ["HomePage", "https://waareetech.com/"],
        ["Leadership Team", "https://waareetech.com/waaree-leadership-team/"],
    ),
    "/why-waaree-tech/": crumbs(
        ["HomePage", "https://waareetech.com/"],
        ["Why Waaree Tech", "https://waareetech.com/why-waaree-tech/"],
    ),
    "/energy-storage/utility-scale-energy-storage/": crumbs(
        ["HomePage", "https://waareetech.com/"],
        ["Utility Scale Energy Storage", "https://waareetech.com/energy-storage/utility-scale-energy-storage/"],
    ),
    "/ci-energy-storage/": crumbs(
        ["HomePage", "https://waareetech.com/"],
        ["Commercial and Industrial Energy Storage", "https://waareetech.com/ci-energy-storage/"],
    ),
    "/ci/wolt-ci-energy-storage/": crumbs(
        ["HomePage", "https://waareetech.com/"],
        ["Commercial and Industrial Energy Storage", "https://waareetech.com/ci-energy-storage/"],
        ["WOLT C&I Energy Storage", "https://waareetech.com/ci/wolt-ci-energy-storage/"],
    ),
    "/residentials/ess-off-grid-inverter/": crumbs(
        ["HomePage", "https://waareetech.com/"],
        ["ESS Off Grid Inverter", "https://waareetech.com/residentials/ess-off-grid-inverter/"],
    ),
    "/residentials/ess-hybrid-inverter/": crumbs(
        ["HomePage", "https://waareetech.com/"],
        ["ESS Hybrid Inverter", "https://waareetech.com/residentials/ess-hybrid-inverter/"],
    ),
    "/blogs/": crumbs(
        ["HomePage", "https://waareetech.com/"],
        ["Blogs", "https://waareetech.com/blogs/"],
    ),
    "/download-center/": crumbs(
        ["HomePage", "https://waareetech.com/"],
        ["Download Centre", "https://waareetech.com/download-center/"],
    ),
    "/investors/corporate-announcements/": crumbs(
        ["HomePage", "https://waareetech.com/"],
        ["Corporate Announcement", "https://waareetech.com/investors/corporate-announcements/"],
    ),
    "/investors/disclosure-under-regulation-46-of-sebi-lodr-regulations-2015/": crumbs(
        ["HomePage", "https://waareetech.com/"],
        ["Disclosure Under regulation 46 of SEBI (LODR) Regulations, 2015", "https://waareetech.com/investors/disclosure-under-regulation-46-of-sebi-lodr-regulations-2015/"],
    ),
    "/investors/corporate-governances/": crumbs(
        ["HomePage", "https://waareetech.com/"],
        ["Corporate Governances", "https://waareetech.com/investors/corporate-governances/"],
    ),
    "/codes-and-policies/": crumbs(
        ["HomePage", "https://waareetech.com/"],
        ["Codes and Policies", "https://waareetech.com/codes-and-policies/"],
    ),
    "/annual-reports/": crumbs(
        ["HomePage", "https://waareetech.com/"],
        ["Annual Reports", "https://waareetech.com/annual-reports/"],
    ),
    "/investors/contact-for-grievances/": crumbs(
        ["HomePage", "https://waareetech.com/"],
        ["Contact For Grievances", "https://waareetech.com/investors/contact-for-grievances/"],
    ),
    "/investors/share-holding-pattern/": crumbs(
        ["HomePage", "https://waareetech.com/"],
        ["Share Holding Pattern", "https://waareetech.com/investors/share-holding-pattern/"],
    ),
    "/investors/financial/": crumbs(
        ["HomePage", "https://waareetech.com/"],
        ["Financial", "https://waareetech.com/investors/financial/"],
    ),
    "/investors/miscellaneous-documents/": crumbs(
        ["HomePage", "https://waareetech.com/"],
        ["Miscellaneous Documents", "https://waareetech.com/investors/miscellaneous-documents/"],
    ),
    "/investors/composition-of-board-and-committees/": crumbs(
        ["HomePage", "https://waareetech.com/"],
        ["Composition of Board and Committees", "https://waareetech.com/investors/composition-of-board-and-committees/"],
    ),
    "/annual-return/": crumbs(
        ["HomePage", "https://waareetech.com/"],
        ["Annual Return", "https://waareetech.com/annual-return/"],
    ),
    "/careers/": crumbs(
        ["HomePage", "https://waareetech.com/"],
        ["Careers", "https://waareetech.com/careers/"],
    ),
    "/enquiry/": crumbs(
        ["HomePage", "https://waareetech.com/"],
        ["Enquiry", "https://waareetech.com/enquiry/"],
    ),
};

export const getBreadcrumbSchema = (path = "/") => {
    const normalized = path.endsWith("/") ? path : `${path}/`;
    return BREADCRUMB_SCHEMAS[normalized] || null;
};
