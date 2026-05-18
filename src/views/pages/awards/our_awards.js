"use client";

import { Swiper, SwiperSlide } from "swiper/react";
import { getImageURL, useSwiperSliderOptions } from "@/lib";

export const AwardsPageOurAwards = ({ data = {}, slug = "our_awards" }) => {
    const { title, awards } = data;

    const { sliderButtons, nextSlide, prevSlide, options } =
        useSwiperSliderOptions({
            slidesPerView: 4,
            noSwiping: false,
            noSwipingClass: "img_wrap",
            spaceBetween: 16,
            breakpoints : {
                320: {
                    slidesPerView: 1,
                },
                575: {
                    slidesPerView: 2,
                },
                1024: {
                    slidesPerView: 3,
                },
                1200: {
                    slidesPerView: 4,
                },  
            },
        });

    return (
        <>
            <section className="award__section" id={slug}>
                <div className="section_bg top"></div>
                <div className="section_bg bottom"></div>
                <div className="custom-container">
                    <div className="row justify-content-center">
                        <div className="col-12 col-lg-10 col-xl-10">
                            <div className="section_header text-center">
                                <h2
                                    className="heading fs-48 fw-300"
                                    dangerouslySetInnerHTML={{
                                        __html: title,
                                    }}
                                />
                            </div>
                        </div>
                    </div>
                    <div className="row">
                        <div className="col-12">
                            <Swiper {...options} className="award__slider">
                                {awards?.map((item, index) => (
                                    <SwiperSlide className="d-flex" key={index}>
                                        <div className="single__item">
                                            <div className="img__wrap">
                                                <img
                                                    className="img-fluid"
                                                    src={getImageURL(
                                                        item.image?.src
                                                    )}
                                                    alt={item.image?.alt}
                                                />
                                            </div>
                                            <div className="award__content theme-gradient-1 text-center">
                                                <h4 className="heading fs-20 fw-600 text-white">
                                                    {item.award_title}
                                                </h4>
                                                <div className="content__wrap text-white">
                                                    <p>{item.description}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </SwiperSlide>
                                ))}
                            </Swiper>
                            <ul className="award__slider_btn list-unstyled justify-content-center">
                                <li
                                    className="prev-btn-award"
                                    onClick={prevSlide}
                                >
                                    <a
                                        href="#!"
                                        onClick={(e) => e.preventDefault()}
                                    >
                                        <svg
                                            width={55}
                                            height={55}
                                            viewBox="0 0 85 85"
                                            fill="none"
                                            xmlns="http://www.w3.org/2000/svg"
                                        >
                                            <rect
                                                    x={5.39655}
                                                    y={5.39655}
                                                    width={76.2069}
                                                    height={76.2069}
                                                    rx="38.1034"
                                                    stroke="#5B5B5B"
                                                    strokeWidth={2}
                                                />
                                                <path
                                                    d="M60.9824 43.0517C61.4776 43.0517 61.879 43.4531 61.879 43.9482C61.879 44.4434 61.4776 44.8448 60.9824 44.8448V43.9482V43.0517ZM25.3715 44.5822C25.0213 44.2321 25.0213 43.6644 25.3715 43.3143L31.0771 37.6087C31.4272 37.2585 31.9949 37.2585 32.345 37.6087C32.6951 37.9588 32.6951 38.5265 32.345 38.8766L27.2733 43.9482L32.345 49.0199C32.6951 49.37 32.6951 49.9377 32.345 50.2878C31.9949 50.6379 31.4272 50.6379 31.0771 50.2878L25.3715 44.5822ZM60.9824 43.9482V44.8448H26.0054V43.9482V43.0517H60.9824V43.9482Z"
                                                    fill="#5B5B5B"
                                                />
                                        </svg>
                                    </a>
                                </li>
                                <li
                                    className="next-btn-award"
                                    onClick={nextSlide}
                                >
                                    <a
                                        href="#!"
                                        onClick={(e) => e.preventDefault()}
                                    >
                                        <svg
                                            width={55}
                                            height={55}
                                            viewBox="0 0 85 85"
                                            fill="none"
                                            xmlns="http://www.w3.org/2000/svg"
                                        >
                                            <rect
                                                x={5.39655}
                                                y={5.39655}
                                                width={76.2069}
                                                height={76.2069}
                                                rx="38.1034"
                                                stroke="#0DB02B"
                                                strokeWidth={2}
                                            />
                                            <path
                                                d="M26.0176 43.0517C25.5224 43.0517 25.121 43.4531 25.121 43.9482C25.121 44.4434 25.5224 44.8448 26.0176 44.8448V43.9482V43.0517ZM61.6285 44.5822C61.9787 44.2321 61.9787 43.6644 61.6285 43.3143L55.9229 37.6087C55.5728 37.2585 55.0051 37.2585 54.655 37.6087C54.3049 37.9588 54.3049 38.5265 54.655 38.8766L59.7267 43.9482L54.655 49.0199C54.3049 49.37 54.3049 49.9377 54.655 50.2878C55.0051 50.6379 55.5728 50.6379 55.9229 50.2878L61.6285 44.5822ZM26.0176 43.9482V44.8448H60.9946V43.9482V43.0517H26.0176V43.9482Z"
                                                fill="#0DB02B"
                                            />
                                        </svg>
                                    </a>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
};
