"use client";

import { Button } from "@/components";
import { getImageURL } from "@/lib";

export const HomePageVideoSection = ({ data = {}, slug = "video_pointer" }) => {
    // If no data or all relevant fields are missing, do not render
    if (
        !data ||
        (!data?.video?.src &&
            !data?.video_thumbnail?.src &&
            (!Array.isArray(data?.list) || data?.list.length === 0) &&
            (!data?.button || !data?.button?.title))
    ) {
        return null;
    }

    const { video, list, button, video_thumbnail } = data;

    const videoSrc = getImageURL(video?.src || "");
    const imageSrc = getImageURL(video_thumbnail?.src);
    const imageAlt = video_thumbnail?.alt || "";

    const getButtonHref = (button) => {
        if (!button) return undefined;
        if (button.url_type === "external" && button.external_url) {
            return button.external_url;
        }
        return button.url;
    };

    return (
        <section className="counteries_video_section" id={slug}>
            <div className="custom-container">
                <div className="row">
                    <div className="col-12">
                        <div className="counteries_video_inner">
                            {(videoSrc || imageSrc) && (
                                <div className="video_container">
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
                            )}
                            {Array.isArray(list) && list.length > 0 && (
                                <div className="counteries_videos_counter">
                                    <ul className="counter__list list-unstyled ">
                                        {list.map((item, index) => (
                                            <li
                                                className="counter__item"
                                                key={index}
                                            >
                                                <div className="content__wrap">
                                                    <h4
                                                        className="heading fs-48 fw-600 text-gradient"
                                                        dangerouslySetInnerHTML={{
                                                            __html: item?.title,
                                                        }}
                                                    />

                                                    <div className="content_wrap fs-20 fw-600">
                                                        <p
                                                            dangerouslySetInnerHTML={{
                                                                __html: item?.description,
                                                            }}
                                                        />
                                                    </div>
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>

                        {button && button.title && (
                            <div className="btn-group text-center">
                                <Button
                                    label={button?.title}
                                    href={getButtonHref(button)}
                                />
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
};
