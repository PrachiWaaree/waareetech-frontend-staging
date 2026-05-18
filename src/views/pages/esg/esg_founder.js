"use client";

import { Button } from "@/components";
import { getImageURL } from "@/lib";

export const EsgFounder = ({ data = {}, slug = "founder" }) => {
    const {
        title,
        description,
        founder,
        image,
        bg_image,
        icon,
        ["button"]: button = [] || {},
    } = data;

    return (
        <section
            className="founder__section"
            style={{
                backgroundImage: `url(${getImageURL(
                    bg_image?.src ||
                        "/upload/media/leadership_bg_1754457904.webp"
                )})`,
            }}
            id={slug}
        >
            <div className="section_bg" />
            <div className="section_overlay" />
            <div className="custom-container">
                <div className="row">
                    <div className="col-12 col-lg-6 col-xl-6 offset-xl-1">
                        <div className="section_header">
                            <div className="icon_wrap">
                                <img
                                    className="img-fluid"
                                    src={getImageURL(
                                        icon?.src ||
                                            "https://waaree-rtl.devsproject.com/upload/media/quote_icon_1754457894.webp"
                                    )}
                                    alt=""
                                />
                            </div>
                            <h3
                                className="heading fs-48 fw-300"
                                dangerouslySetInnerHTML={{
                                    __html: data?.quotes,
                                }}
                            />
                        </div>
                        <div className="content__wrap fs-20 fw-600">
                            <p
                                dangerouslySetInnerHTML={{
                                    __html: description,
                                }}
                            />
                        </div>
                        <div className="content__wrap blockquote fs-36 fw-300">
                            <p dangerouslySetInnerHTML={{ __html: title }} />
                        </div>
                        <div className="profile__wrap">
                            <h4
                                className="heading fs-28 fw-600"
                                dangerouslySetInnerHTML={{
                                    __html: data?.name,
                                }}
                            />

                            <h5
                                className="heading fs-20 fw-600"
                                dangerouslySetInnerHTML={{
                                    __html: data?.designation,
                                }}
                            />
                        </div>
                        {!!button && button?.title && (
                            <div className="btn-group">
                                <Button
                                    href={button?.url || "#"}
                                    label={button?.title || "Read More"}
                                />

                                {/* href={} */}
                                {/* </Button> */}
                            </div>
                        )}
                    </div>
                    <div className="col-12 col-lg-6 col-xl">
                        <div className="founder__img">
                            <img
                                className="img-fluid"
                                src={getImageURL(
                                    image?.src ||
                                        "https://waaree-rtl.devsproject.com/upload/media/hitesh_1754457884.webp"
                                )}
                                alt=""
                            />
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};
