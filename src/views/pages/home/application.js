"use client";

import { Button } from "@/components";
import { Swiper, SwiperSlide } from "swiper/react";
import { getImageURL, useSwiperSliderOptions } from "@/lib";
import { Pagination } from "swiper/modules";

export const HomePageApplication = ({ data = {}, slug = "applications" }) => {
    const { heading = "", list = [] } = data;

    const { options } = useSwiperSliderOptions({
        modules: [Pagination],
        freeMode: false,
        speed: 2000,
        direction: "horizontal",
        spaceBetween: 40,
        slidesPerView: 1,
        loop: true,
        allowTouchMove: true,
        pagination: {
            el: ".swiper-pagination",
            clickable: true,
        },
        breakpoints: {
            240: {
                slidesPerView: 1,
            },
            768: {
                slidesPerView: 2,
            },
            992: {
                slidesPerView: 3,
            },
            1200: {
                slidesPerView: 4,
            },
        },
    });

    if (!Array.isArray(list) || list.length === 0) {
        return null;
    }

    const getButtonProps = (button) => {
        if (!button) return {};
        let href = button.url || button.url_1 || "#";
        let type = button.url_type === "internal" ? "link" : "a";
        let target = button.open_new_tab === "yes" ? "_blank" : "_self";
        let rel =
            button.open_new_tab === "yes" ? "noopener noreferrer" : undefined;
        return {
            label: button.title,
            href,
            type,
            target,
            rel,
        };
    };

    return (
        <section className="our_application_section" id={slug}>
            <div className="custom-container">
                <div className="row justify-content-center">
                    <div className="col-12 col-md-7 col-xl-7">
                        <div className="section_header">
                            <h3
                                className="heading text-center fs-48 fw-300"
                                dangerouslySetInnerHTML={{
                                    __html: heading,
                                }}
                            />
                        </div>
                    </div>
                </div>
                <div className="our_application_inner">
                    <div className="row">
                        <div className="col-12">
                            <div className="our_application_row">
                                <div className="our_application_slider">
                                    <Swiper {...options}>
                                        {list.map((item, idx) => {
                                            const imageSrc = getImageURL(
                                                item?.image?.src
                                            );
                                            const imageAlt =
                                                item?.image?.alt || "";
                                            const buttonProps = getButtonProps(
                                                item?.button
                                            );
                                            return (
                                                <SwiperSlide key={idx}>
                                                    <div className="our_application_col">
                                                        <div className="our_application_img">
                                                            {imageSrc && (
                                                                <img
                                                                    src={
                                                                        imageSrc
                                                                    }
                                                                    alt={
                                                                        imageAlt
                                                                    }
                                                                    className="img-fluid"
                                                                />
                                                            )}
                                                        </div>
                                                        <div className="our_application_content">
                                                            <h4
                                                                className="fs-36"
                                                                dangerouslySetInnerHTML={{
                                                                    __html: item?.title,
                                                                }}
                                                            />
                                                            {/* {}
                                                            </h4> */}
                                                            <div className="content__wrap fs-16">
                                                                <p
                                                                    dangerouslySetInnerHTML={{
                                                                        __html: item?.description,
                                                                    }}
                                                                />
                                                            </div>
                                                            {buttonProps.label && (
                                                                <div className="btn-group text-left">
                                                                    <Button
                                                                        {...buttonProps}
                                                                    />
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </SwiperSlide>
                                            );
                                        })}
                                    </Swiper>
                                    <div className="swiper-pagination" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};
