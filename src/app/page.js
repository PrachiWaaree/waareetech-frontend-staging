import { renderHTMLPage } from "@/lib";
import { LOCAL_BUSINESS_SCHEMA, toJsonLd } from "@/config/schema";

export default async function Home() {
    return (
        <>
            {/* LocalBusiness schema: homepage only */}
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: toJsonLd(LOCAL_BUSINESS_SCHEMA),
                }}
            />
            {await renderHTMLPage(["new-home"])}
        </>
    );
}
