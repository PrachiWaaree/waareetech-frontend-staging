import { renderHTMLPage } from "@/lib";

export default async function Page({ params }) {
    const { slug } = await params;

    return renderHTMLPage(slug);
}
