"use client";

import { Button } from "@/components";
import { getImageURL } from "@/lib";

export const HomePageBanner = ({ data = {}, slug = "home-banner" }) => {
    const {
        banner_video = {},
        banner_image = {},
        cta = {},
        description = "",
        title = "",
        banner_scroll_text = "",
        link = {},
    } = data;

    const videoSrc = getImageURL(banner_video?.src || "");
    const imageSrc = getImageURL(banner_image?.src);
    const imageAlt = banner_image?.alt || "";

    const ctaButton =
        cta && cta.title && (cta.url || cta.external_url) ? (
            <Button
                label={cta.title}
                href={cta.url_type === "external" ? cta.external_url : cta.url}
                target={cta.open_new_tab === "yes" ? "_blank" : undefined}
            />
        ) : null;

    // Map scroll text and link from data.banner_scroll_text and data.link
    const scrollText = banner_scroll_text || "";
    const scrollLink =
        link?.url ||
        link?.url_1 ||
        (link?.url_type === "external" ? link?.external_url : undefined) ||
        "#";
    const scrollLinkTarget =
        link?.open_new_tab === "yes" ? "_blank" : undefined;
    const scrollLinkRel =
        link?.open_new_tab === "yes" ? "noopener noreferrer" : undefined;

    return (
        <>
            <section className="home__banner__usa" id={slug}>
                <div className="banner__rtl_wrapper">
                    <div className="banner__rtl_slider">
                        <div className="swiper-wrapper">
                            <div className="swiper-slide">
                                <div className="item__wrap">
                                    <div className="img__wrap">
                                        {videoSrc ? (
                                            <video
                                                id="video-main"
                                                autoPlay
                                                playsInline
                                                loop
                                                muted
                                                poster={imageSrc || ""}
                                                width="100%"
                                            >
                                                <source
                                                    src={videoSrc}
                                                    type="video/mp4"
                                                />
                                            </video>
                                        ) : imageSrc ? (
                                            <img
                                                className="img-fluid bg_img"
                                                src={imageSrc}
                                                alt={imageAlt}
                                            />
                                        ) : null}
                                    </div>
                                    <div className="single__item">
                                        <div className="custom-container">
                                            <div className="row justify-content-center">
                                                <div className="col-12 col-md-10 col-lg-7">
                                                    <div className="banner__area">
                                                        <div className="banner__content text-white text-center">
                                                            <h1
                                                                className="h1 fs-72 fw-600 text-white"
                                                                dangerouslySetInnerHTML={{
                                                                    __html: title,
                                                                }}
                                                            />
                                                            {ctaButton}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="scroll_bottom_icon fs-14">
                                        {scrollText ? (
                                            <p
                                                dangerouslySetInnerHTML={{
                                                    __html: scrollText,
                                                }}
                                            />
                                        ) : null}
                                        <div className="container_mouse">
                                            <a
                                                href={scrollLink}
                                                onClick={(e) => {
                                                    if (
                                                        scrollLink?.startsWith(
                                                            "#"
                                                        ) &&
                                                        link?.open_new_tab !==
                                                            "yes"
                                                    ) {
                                                        e.preventDefault();
                                                        const targetElement =
                                                            document.getElementById(
                                                                scrollLink.slice(
                                                                    1
                                                                )
                                                            );
                                                        if (targetElement) {
                                                            const y =
                                                                targetElement.getBoundingClientRect()
                                                                    .top +
                                                                window.pageYOffset -
                                                                80;
                                                            window.scrollTo({
                                                                top: y,
                                                                behavior:
                                                                    "smooth",
                                                            });
                                                        }
                                                    }
                                                }}
                                                target={scrollLinkTarget}
                                                rel={scrollLinkRel}
                                            >
                                                <span className="mouse-btn">
                                                    <span className="mouse-scroll" />
                                                </span>
                                            </a>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="banner-pagination" />
                    </div>
                </div>
            </section>
        </>
    );
};
