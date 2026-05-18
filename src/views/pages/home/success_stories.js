"use client";

import { Swiper, SwiperSlide } from "swiper/react";
import { getImageURL, useSwiperSliderOptions } from "@/lib";
import { Navigation } from "swiper/modules";

export const HomePageSuccessStories = ({
    data = {},
    slug = "success_stories",
}) => {
    const { list = [] } = data;

    const {
        nextSlide,
        prevSlide,
        options: imagesSliderOptions,
    } = useSwiperSliderOptions({
        modules: [Navigation],
        clickable: true,
        loop: true,
        slidesPerView: 1,
        breakpoints: {
            260: {
                slidesPerView: 1,
                centeredSlides: true,
                spaceBetween: 20,
            },
            600: {
                centeredSlides: false,
                slidesPerView: 1,
                spaceBetween: 20,
            },
            767: {
                slidesPerView: 1,
                spaceBetween: 20,
            },
        },
    });

    return (
        <>
            <section className="client_name_testimonial_section">
                <div className="custom-container">
                    <div className="client_name_testimonial_inner">
                        <div className="row justify-content-center align-items-center">
                            <div className="col-12 col-md-10 col-lg-9 col-xl-8">
                                <div className="client_name_testimonial_row">
                                    <div className="client_name_testimonial_slider">
                                        <Swiper {...imagesSliderOptions}>
                                            {list.map((item, idx) => (
                                                <SwiperSlide key={idx}>
                                                    <div className="client_name_testimonial_col">
                                                        <div className="client_name_testimonial_box">
                                                            <div className="client_image-outer">
                                                                <div className="client_image">
                                                                    <img
                                                                        src={getImageURL(
                                                                            item
                                                                                .image
                                                                                ?.src
                                                                        )}
                                                                        alt={
                                                                            item
                                                                                .image
                                                                                ?.alt ||
                                                                            item.name ||
                                                                            ""
                                                                        }
                                                                    />
                                                                </div>
                                                            </div>
                                                            <div className="content__wrap fs-16">
                                                                <p
                                                                    dangerouslySetInnerHTML={{
                                                                        __html: item?.description,
                                                                    }}
                                                                />
                                                            </div>
                                                            <div className="client_name">
                                                                <h5
                                                                    className="fs-28 text-gradient text-center"
                                                                    dangerouslySetInnerHTML={{
                                                                        __html: item?.name,
                                                                    }}
                                                                />

                                                                <div
                                                                    className="fs-18"
                                                                    dangerouslySetInnerHTML={{
                                                                        __html: item?.designation,
                                                                    }}
                                                                />
                                                            </div>
                                                        </div>
                                                        <div className="left_icon_qutos">
                                                            <img
                                                                src={getImageURL(
                                                                    "/upload/media/quote_left_1756895608.webp"
                                                                )}
                                                                alt="Quote Left"
                                                            />
                                                        </div>
                                                        <div className="right_icon_qutos">
                                                            <img
                                                                src={getImageURL(
                                                                    "/upload/media/quote_right_1756895616.webp"
                                                                )}
                                                                alt="Quote Right"
                                                            />
                                                        </div>
                                                    </div>
                                                </SwiperSlide>
                                            ))}
                                        </Swiper>
                                    </div>
                                    <ul className="pc__slider_btn list-unstyled justify-content-center">
                                        <li
                                            className="prev-btn-client-name"
                                            tabIndex={0}
                                            role="button"
                                            aria-label="Previous slide"
                                        >
                                            <a
                                                href="#!"
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    prevSlide();
                                                }}
                                            >
                                                <svg
                                                    width={65}
                                                    height={65}
                                                    viewBox="0 0 65 65"
                                                    fill="none"
                                                    xmlns="http://www.w3.org/2000/svg"
                                                >
                                                    <rect
                                                        x={-1}
                                                        y={1}
                                                        width={63}
                                                        height={63}
                                                        rx="31.5"
                                                        transform="matrix(-1 0 0 1 63 0)"
                                                        stroke="currentColor"
                                                        strokeWidth={2}
                                                    />
                                                    <path
                                                        d="M51.9744 31.0003C52.5265 30.9862 52.9855 31.4223 52.9997 31.9744C53.0138 32.5265 52.5777 32.9855 52.0256 32.9997L51.9744 31.0003ZM12.3112 33.725C11.9108 33.3446 11.8946 32.7117 12.275 32.3113L18.4737 25.7863C18.8541 25.3858 19.4871 25.3696 19.8875 25.75C20.2879 26.1304 20.3041 26.7633 19.9237 27.1638L14.4138 32.9637L20.2137 38.4737C20.6142 38.8541 20.6304 39.4871 20.25 39.8875C19.8696 40.2879 19.2367 40.3041 18.8362 39.9237L12.3112 33.725ZM52 32L52.0256 32.9997L13.0256 33.9997L13 33L12.9744 32.0003L51.9744 31.0003L52 32Z"
                                                        fill="currentColor"
                                                    />
                                                </svg>
                                            </a>
                                        </li>
                                        <li
                                            className="next-btn-client-name"
                                            tabIndex={0}
                                            role="button"
                                            aria-label="Next slide"
                                        >
                                            <a
                                                href="#!"
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    nextSlide();
                                                }}
                                            >
                                                <svg
                                                    width={65}
                                                    height={65}
                                                    viewBox="0 0 65 65"
                                                    fill="none"
                                                    xmlns="http://www.w3.org/2000/svg"
                                                >
                                                    <rect
                                                        x={1}
                                                        y={1}
                                                        width={63}
                                                        height={63}
                                                        rx="31.5"
                                                        stroke="currentColor"
                                                        strokeWidth={2}
                                                    />
                                                    <path
                                                        d="M13.0256 31.0003C12.4735 30.9862 12.0145 31.4223 12.0003 31.9744C11.9862 32.5265 12.4223 32.9855 12.9744 32.9997L13.0256 31.0003ZM52.6888 33.725C53.0892 33.3446 53.1054 32.7117 52.725 32.3113L46.5263 25.7863C46.1459 25.3858 45.5129 25.3696 45.1125 25.75C44.7121 26.1304 44.6959 26.7633 45.0763 27.1638L50.5862 32.9637L44.7863 38.4737C44.3858 38.8541 44.3696 39.4871 44.75 39.8875C45.1304 40.2879 45.7633 40.3041 46.1638 39.9237L52.6888 33.725ZM13 32L12.9744 32.9997L51.9744 33.9997L52 33L52.0256 32.0003L13.0256 31.0003L13 32Z"
                                                        fill="currentColor"
                                                    />
                                                </svg>
                                            </a>
                                        </li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
};
