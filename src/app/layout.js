import "swiper/css";
import "swiper/css/bundle";
import "react-datepicker/dist/react-datepicker.css";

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
import "@/styles/waaree-prime.css";
import "@/styles/our-client.css";
import "@/styles/why-rtl.css";
import "@/styles/hide-show.css";
import { primaryFont } from "@/theme";
import { GLOBAL_META } from "@/config";
import { getMetaData, getMetaDetailsAPI } from "@/lib";
import parse from "html-react-parser";

export async function generateMetadata() {
    return await getMetaData(["new-home"]);
}

export default async function RootLayout({ children }) {
    const response = await getMetaDetailsAPI(["new-home"]);

    const {
        global_header_script,
        page_header_script,
        global_body_script,
        global_footer_script,
        page_footer_script,
    } = response?.data || {};

    return (
        <html>
            <head>
                {!!global_header_script && parse(global_header_script)}
                {!!page_header_script && parse(page_header_script)}
            </head>

            <body className={`${primaryFont.className} antialiased`}>
                {!!global_body_script && parse(global_body_script)}
                {children}

                {!!global_footer_script && parse(global_footer_script)}
                {!!page_footer_script && parse(page_footer_script)}
            </body>
        </html>
    );
}
