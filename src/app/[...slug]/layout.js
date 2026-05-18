import parse from "html-react-parser";
//
import { getMetaData, getMetaDetailsAPI } from "@/lib";

export async function generateMetadata({ params }) {
    const { slug } = await params;

    return getMetaData(slug);
}

export default async function Layout({ children, params }) {
    const { slug } = await params;

    const response = await getMetaDetailsAPI(slug);

    const {
        global_header_script,
        page_header_script,
        global_body_script,
        global_footer_script,
        page_footer_script,
    } = response?.data || {};

    return (
        <>
            <head>
                {!!global_header_script && parse(global_header_script)}
                {!!page_header_script && parse(page_header_script)}
            </head>

            {!!global_body_script && parse(global_body_script)}
            {children}
            {!!global_footer_script && parse(global_footer_script)}
            {!!page_footer_script && parse(page_footer_script)}
        </>
    );
}
