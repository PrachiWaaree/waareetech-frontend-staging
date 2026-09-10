"use client";

import { Swiper, SwiperSlide } from "swiper/react";
import { getImageURL, useSwiperSliderOptions } from "@/lib";
import { Autoplay } from "swiper/modules";

export const HomePageTrustedClientSection = ({
    data = {},
    slug = "home_trusted_client",
}) => {
    const { icon_slider = [] } = data;

    const { options } = useSwiperSliderOptions({
        modules: [Autoplay],
        freeMode: true,
        speed: 2000,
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
                slidesPerView: 2.3,
            },
            767: {
                slidesPerView: 3,
                spaceBetween: 20,
            },
            992: {
                slidesPerView: 5,
            },
            1200: {
                slidesPerView: 7,
            },
        },
    });

    if (!Array.isArray(icon_slider) || icon_slider.length === 0) {
        return null;
    }

    return (
        <>
            <section className="trusted__section client_slider_sec" id={slug}>
                <div className="row">
                    <div className="col-12">
                        <div className="trusted__bg_wrapper">
                            <div className="row">
                                <div className="col-12">
                                    <div className="client_slider">
                                        <Swiper {...options}>
                                            {icon_slider.map((item, idx) => {
                                                const icon = item?.icon;
                                                if (!icon?.src) return null;
                                                return (
                                                    <SwiperSlide key={idx}>
                                                        <div className="client_logo_inr">
                                                            <img
                                                                className="img-fluid"
                                                                src={getImageURL(
                                                                    icon.src
                                                                )}
                                                                alt={
                                                                    icon.alt ||
                                                                    ""
                                                                }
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
        </>
    );
};
