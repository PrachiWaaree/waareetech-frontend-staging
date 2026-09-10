"use client";

import { Swiper, SwiperSlide } from "swiper/react";
import { getImageURL, useSwiperSliderOptions } from "@/lib";
import { Autoplay } from "swiper/modules";

export const HomePageCertificationSection = ({
    data = {},
    slug = "certification",
}) => {
    const { certifications = [], description, heading } = data;

    const { options } = useSwiperSliderOptions({
        modules: [Autoplay],
        freeMode: true,
        speed: 4000,
        direction: "horizontal",
        clickable: false,
        slidesPerView: 1,
        loop: true,
        allowTouchMove: false,
        autoplay: {
            delay: 0,
            disableOnInteraction: false,
        },
        breakpoints: {
            0: {
                slidesPerView: 3,
            },
            768: {
                slidesPerView: 4,
            },
            992: {
                slidesPerView: 5,
            },
            1200: {
                slidesPerView: 7,
            },
        },
    });

    if (!Array.isArray(certifications) || certifications.length === 0) {
        return null;
    }

    return (
        <section className="quality_cert_sec" id={slug}>
            <div className="custom-container">
                <div className="quality_cert_inner">
                    <div className="row justify-content-center">
                        <div className="col-12 col-md-7 col-xl-7">
                            <div className="section_header">
                                <h3
                                    className="heading text-center fs-48 fw-300"
                                    dangerouslySetInnerHTML={{
                                        __html: heading,
                                    }}
                                />
                                <div className="content__wrap text-center fs-20">
                                    <p
                                        dangerouslySetInnerHTML={{
                                            __html: description,
                                        }}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="row">
                        <div className="col-12 col-md-12 col-xl-12">
                            <div className="quality_cert_row">
                                <div className="quality_cert_slider">
                                    <Swiper {...options}>
                                        {certifications.map((item, idx) => {
                                            const icon = item?.icon;
                                            if (!icon?.src) return null;
                                            return (
                                                <SwiperSlide key={idx}>
                                                    <div className="quality_cert_col">
                                                        <img
                                                            src={getImageURL(
                                                                icon.src
                                                            )}
                                                            alt={icon.alt || ""}
                                                            width={
                                                                icon.dimensions
                                                                    ?.width ||
                                                                undefined
                                                            }
                                                            height={
                                                                icon.dimensions
                                                                    ?.height ||
                                                                undefined
                                                            }
                                                            className="img-fluid"
                                                        />
                                                    </div>
                                                </SwiperSlide>
                                            );
                                        })}
                                    </Swiper>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};
