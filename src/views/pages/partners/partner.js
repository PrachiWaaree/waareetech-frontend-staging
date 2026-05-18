"use client";

import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import { getImageURL, useSwiperSliderOptions } from "@/lib";

export const PartnerPagePartner = ({ data = {}, slug = "partner_with_us" }) => {
    const { title, description, group_slider = [] } = data;

    // Only render if at least one of title, description, or group_slider has data
    const hasTitle = typeof title === "string" && title.trim() !== "";
    const hasDescription =
        typeof description === "string" && description.trim() !== "";
    const hasSlider = Array.isArray(group_slider) && group_slider.length > 0;

    if (!hasTitle && !hasDescription && !hasSlider) {
        return null;
    }

    const { options } = useSwiperSliderOptions({
        slidesPerView: 1,
        noSwiping: false,
        modules: [Navigation],
        navigation: {
            prevEl: ".prev-btn-grp",
            nextEl: ".next-btn-grp",
        },
        spaceBetween: 16,
        breakpoints: {
            260: {
                slidesPerView: 1,
                spaceBetween: 16,
            },
            600: {
                slidesPerView: 2,
                spaceBetween: 16,
            },
            992: {
                slidesPerView: 2,
                spaceBetween: 16,
            },
            1200: {
                slidesPerView: 3,
                spaceBetween: 16,
            },
        },
    });

    return (
        <section
            className="award__section grp__company_section partner_section"
            id={slug}
        >
            <div className="custom-container">
                <div className="row">
                    {(hasTitle || hasDescription) && (
                        <div className="col-12 col-lg-4 col-xl-3">
                            <div className="grp__company_block">
                                {hasTitle && (
                                    <div className="section_header">
                                        <h4
                                            className="heading fs-48 fw-300"
                                            dangerouslySetInnerHTML={{
                                                __html: title,
                                            }}
                                        />
                                    </div>
                                )}
                                {hasDescription && (
                                    <div className="content__wrap">
                                        <p
                                            dangerouslySetInnerHTML={{
                                                __html: description,
                                            }}
                                        />
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                    {hasSlider && (
                        <div className="col-12 col-lg-8 col-xl-9">
                            <div className="grp__company_slider_wrap">
                                <Swiper
                                    {...options}
                                    className="grp__company_slider"
                                >
                                    {group_slider.map((item, idx) => (
                                        <SwiperSlide
                                            key={idx}
                                            className="d-flex"
                                        >
                                            <div className="single__item">
                                                <div className="img__wrap">
                                                    {item?.image?.src && (
                                                        <img
                                                            src={getImageURL(
                                                                item.image.src
                                                            )}
                                                            alt={
                                                                item?.image
                                                                    ?.alt ||
                                                                item?.title ||
                                                                ""
                                                            }
                                                        />
                                                    )}
                                                </div>
                                                {item?.title && (
                                                    <div className="award__content theme-gradient-1 text-center">
                                                        <h4 className="heading fs-20 fw-600 text-white">
                                                            {item.title}
                                                        </h4>
                                                    </div>
                                                )}
                                            </div>
                                        </SwiperSlide>
                                    ))}
                                </Swiper>
                                <ul className="grp__company__slider_btn list-unstyled justify-content-center">
                                    <li className="prev-btn-grp">
                                        <a
                                            href="#!"
                                            onClick={(e) => e.preventDefault()}
                                        >
                                            <svg
                                                width={65}
                                                height={65}
                                                viewBox="0 0 65 65"
                                                fill="none"
                                                xmlns="http://www.w3.org/2000/svg"
                                            >
                                                <rect
                                                x={-0.9375}
                                                y={0.9375}
                                                width={59.0625}
                                                height={58.125}
                                                rx="29.0625"
                                                transform="matrix(-1 0 0 1 61.125 3)"
                                                stroke="#5B5B5B"
                                                strokeWidth={1.875}
                                            />
                                            <path
                                                d="M50.8125 33C51.3303 33 51.75 33.4197 51.75 33.9375C51.75 34.4553 51.3303 34.875 50.8125 34.875V33.9375V33ZM13.5751 34.6004C13.209 34.2343 13.209 33.6407 13.5751 33.2746L19.5413 27.3084C19.9074 26.9423 20.501 26.9423 20.8671 27.3084C21.2332 27.6745 21.2332 28.2681 20.8671 28.6342L15.5638 33.9375L20.8671 39.2408C21.2332 39.6069 21.2332 40.2005 20.8671 40.5666C20.501 40.9327 19.9074 40.9327 19.5413 40.5666L13.5751 34.6004ZM50.8125 33.9375V34.875H14.238V33.9375V33H50.8125V33.9375Z"
                                                fill="#5B5B5B"
                                            />
                                            </svg>
                                        </a>
                                    </li>
                                    <li className="next-btn-grp">
                                        <a
                                            href="#!"
                                            onClick={(e) => e.preventDefault()}
                                        >
                                            <svg
                                                width={65}
                                                height={65}
                                                viewBox="0 0 65 65"
                                                fill="none"
                                                xmlns="http://www.w3.org/2000/svg"
                                            >
                                                <rect
                                                x={3}
                                                y={3.9375}
                                                width={59.0625}
                                                height={58.125}
                                                rx="29.0625"
                                                stroke="#0DB02B"
                                                strokeWidth={1.875}
                                            />
                                            <path
                                                d="M14.25 33C13.7322 33 13.3125 33.4197 13.3125 33.9375C13.3125 34.4553 13.7322 34.875 14.25 34.875V33.9375V33ZM51.4874 34.6004C51.8535 34.2343 51.8535 33.6407 51.4874 33.2746L45.5212 27.3084C45.1551 26.9423 44.5615 26.9423 44.1954 27.3084C43.8293 27.6745 43.8293 28.2681 44.1954 28.6342L49.4987 33.9375L44.1954 39.2408C43.8293 39.6069 43.8293 40.2005 44.1954 40.5666C44.5615 40.9327 45.1551 40.9327 45.5212 40.5666L51.4874 34.6004ZM14.25 33.9375V34.875H50.8245V33.9375V33H14.25V33.9375Z"
                                                fill="#0DB02B"
                                            />
                                            </svg>
                                        </a>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
};
