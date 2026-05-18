"use server";

import { cookies } from "next/headers";
//
import { PagesLayout } from "@/layouts";
import { fetchUrlGenerator } from "@/utilities";
import { PagesSectionsView } from "@/views/pages";
import { API_ENDPOINTS, GLOBAL_META } from "@/config";
import { PageNotFound } from "@/components";

export const getMetaDetailsAPI = async (slug = []) => {
    try {
        if (!slug?.length) {
            return {
                status: false,
                error: "Slug not found",
            };
        }

        const cookiesStorage = await cookies();
        let language = cookiesStorage.get("lang")?.value || "en";
        let url = await fetchUrlGenerator(true, API_ENDPOINTS["SLUG"]);

        const payload = {
            slug: slug,
            meta: true,
            lang: language,
        };

        const raw_response = await fetch(url, {
            cache: "no-store",
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
        });

        if (!raw_response?.ok) {
            const errorText = await raw_response.text();
            throw new Error(`API request failed: ${raw_response.status}`);
        }

        const response = await raw_response.json();

        return response;
    } catch (error) {
        return {
            status: false,
            error: error?.message,
        };
    }
};

export const getMetaData = async (slug = []) => {
    try {
        if (!slug?.length || !Array.isArray(slug)) {
            throw new Error("Page not found - Invalid slug");
        }

        const response = await getMetaDetailsAPI(slug);

        if (response?.status && response?.data) {
            const {
                title,
                description,
                keywords,
                global_header_script,
                global_body_script,
                global_footer_script,
                page_header_script,
                page_footer_script,
            } = response.data;

            return {
                title: title || GLOBAL_META?.title,
                description: description || GLOBAL_META?.description,
                keywords: keywords || GLOBAL_META?.keywords,
                globalHeaderScript:
                    global_header_script || GLOBAL_META?.global_header_script,
                globalBodyScript:
                    global_body_script || GLOBAL_META?.global_body_script,
                globalFooterScript:
                    global_footer_script || GLOBAL_META?.global_footer_script,
                pageHeaderScript:
                    page_header_script || GLOBAL_META?.page_header_script,
                pageFooterScript:
                    page_footer_script || GLOBAL_META?.page_footer_script,
            };
        }

        return GLOBAL_META;
    } catch (error) {
        console.error("Error in getMetaData:", error);

        if (process.env.NODE_ENV === "development") {
            return {
                ...GLOBAL_META,
                error: error.message,
            };
        }

        return GLOBAL_META;
    }
};
export const renderHTMLPage = async (slug = [], language = "en") => {
    try {
        if (!slug?.length) {
            throw new Error("Page not found");
        }

        const cookiesStorage = await cookies();

        let language = cookiesStorage.get("lang")?.value || "en";

        let url = await fetchUrlGenerator(true, API_ENDPOINTS["SLUG"]);

        const raw_response = await fetch(url, {
            cache: "no-store",
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                slug: slug?.map((item) => decodeURIComponent(item)),
                lang: language,
            }),
        });

        if (!raw_response?.ok) {
            throw new Error("Page not found");
        }

        const response = await raw_response?.json();

        if (response?.status) {
            return (
                <>
                    <PagesLayout
                        headerData={response?.header?.data}
                        footerData={response?.footer?.data}
                        whatssAppConfig={response?.whatsapp}
                        otherData={response?.other_data}
                    >
                        <PagesSectionsView
                            sectionsData={response?.data}
                            slug={slug}
                        />
                    </PagesLayout>
                </>
            );
        } else {
            throw new Error(response?.message || "Page not found");
        }
    } catch (error) {
        console.log(error);
        return (
            <>
                <PageNotFound/>
            </>
        );
    }
};
