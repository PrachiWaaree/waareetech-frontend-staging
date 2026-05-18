"use client";

import { getImageURL } from "@/lib";

export const AboutPageFooterIllustration = ({
    data = {},
    slug = "footer_icon",
}) => {
    const { image } = data;
    return (
        <>
            <section className="footer__icon_section" id={slug}>
                <div className="custom-container-fluid g-0">
                    <div className="icon__wrapper text-center">
                        <div className="img_block">
                            <img
                                className="img-fluid"
                                src={getImageURL(image?.src)}
                                alt="footer-illustration"
                            />
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
};
