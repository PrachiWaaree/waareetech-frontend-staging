"use client";

import { useEffect, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
//
import { Button, ErrorMessage } from "@/components";
import { useCommonContext } from "@/contexts";
import { getImageURL, useSwiperSliderOptions } from "@/lib";
import { cleanSEOTags } from "@/utilities";
import { useRouter } from "next/navigation";

export const ProductPageResource = ({
    data = {},
    slug = "product_resources",
}) => {
    const {
        title,
        parent_class,
        button,
        ["reference-by-blog"]: referenceBlog,
        ["reference-by-media"]: referenceMedia,
        ["reference-by-whitepaper"]: referenceWhitepaper,
        ["reference-by-case-study"]: referencecaseStudy,
        ["reference-by-events"]: referenceEvents,
    } = data;

    const { is480, is768, is992, is1200, isDesktop } = useCommonContext();

    let slidesToShow = 1;

    if (is480) {
        slidesToShow = 1;
    } else if (is768) {
        slidesToShow = 2;
    } else if (is992 || is1200) {
        slidesToShow = 3;
    } else if (isDesktop) {
        slidesToShow = 4;
    }

    const [selected, setSelected] = useState("");
    const [filteredBlogs, setFilteredBlogs] = useState([]);

    const handleChange = (event) => {
        const newValue = event?.target?.value;
        setSelected(newValue);
        setFilteredBlogs(getFilteredResources(newValue));
    };

    const getFilteredResources = (slug = "") => {
        switch (slug) {
            case "blog":
                return referenceBlog?.list || referenceBlog || [];
            case "media":
                return referenceMedia?.list || referenceMedia || [];
            case "whitepaper":
                return referenceWhitepaper?.list || referenceWhitepaper || [];
            case "events":
                return referenceEvents?.list || referenceEvents || [];
            default:
                return [
                    referenceBlog?.list?.at(0) || referenceBlog?.at(0),
                    referenceMedia?.list?.at(0) || referenceMedia?.at(0),
                    referenceWhitepaper?.list?.at(0) ||
                        referenceWhitepaper?.at(0),
                    referenceEvents?.list?.at(0) || referenceEvents?.at(0),
                ];
        }
    };

    const { sliderButtons, nextSlide, prevSlide, options } =
        useSwiperSliderOptions({
            slidesPerView: slidesToShow,
            noSwiping: false,
            noSwipingClass: "img_wrap",
            breakpoints: {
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

    useEffect(() => {
        setFilteredBlogs(getFilteredResources(""));
    }, []);

    const getNoResourceMessage = () => {
        switch (selected) {
            case "blog":
                return <ErrorMessage>No Blog found</ErrorMessage>;
            case "media":
                return <ErrorMessage>No Press Release found</ErrorMessage>;
            case "whitepaper":
                return <ErrorMessage>No Whitepaper found</ErrorMessage>;
            case "events":
                return <ErrorMessage>No event found</ErrorMessage>;
            default:
                return "No resources found.";
        }
    };

    return (
        <section
            className={`resource__section ${parent_class || ""}`}
            id={slug}
        >
            <div className="custom-container">
                <div className="section_header">
                    <div className="row">
                        <div className="col-12 col-md-4 col-lg-4 col-xl-5">
                            <h4
                                className="heading fs-48 fw-300"
                                dangerouslySetInnerHTML={{
                                    __html: cleanSEOTags(title || "Resources"),
                                }}
                            />
                        </div>
                        <div className="col-12 col-md-8 col-lg-8 col-xl-7">
                            <div className="btn-group">
                                <form action="">
                                    <select
                                        className="form-field"
                                        name="options"
                                        value={selected}
                                        onChange={handleChange}
                                    >
                                        <option value="">All Resources</option>
                                        <option value="blog">Blog</option>
                                        <option value="media">
                                            Press Release
                                        </option>
                                        <option value="whitepaper">
                                            Whitepaper
                                        </option>
                                        <option value="events">Events</option>
                                    </select>
                                </form>

                                {button?.url && (
                                    <Button
                                        role="button"
                                        label={button?.title}
                                        href={button?.url}
                                    />
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="custom-container-fluid">
                <div className="blog__slider">
                    {filteredBlogs && filteredBlogs.length > 0 ? (
                        <Swiper
                            {...options}
                            onSlideChange={(swiper) => {
                                const nextBtn =
                                    document.querySelector(".next-btn-blog");
                                const prevBtn =
                                    document.querySelector(".prev-btn-blog");

                                if (nextBtn && prevBtn) {
                                    if (swiper.isBeginning) {
                                        prevBtn.classList.add(
                                            "swiper-button-disabled",
                                        );
                                    } else {
                                        prevBtn.classList.remove(
                                            "swiper-button-disabled",
                                        );
                                    }

                                    if (swiper.isEnd) {
                                        nextBtn.classList.add(
                                            "swiper-button-disabled",
                                        );
                                    } else {
                                        nextBtn.classList.remove(
                                            "swiper-button-disabled",
                                        );
                                    }
                                }
                            }}
                            onAfterInit={(swiper) => {
                                const nextBtn =
                                    document.querySelector(".next-btn-blog");
                                const prevBtn =
                                    document.querySelector(".prev-btn-blog");

                                if (nextBtn && prevBtn) {
                                    if (swiper.isBeginning) {
                                        prevBtn.classList.add(
                                            "swiper-button-disabled",
                                        );
                                    }
                                    if (swiper.isEnd) {
                                        nextBtn.classList.add(
                                            "swiper-button-disabled",
                                        );
                                    }
                                }
                            }}
                        >
                            {filteredBlogs?.map((item, index) => (
                                <SwiperSlide key={index}>
                                    <RenderBlog item={item} index={index} />
                                </SwiperSlide>
                            ))}
                        </Swiper>
                    ) : (
                        <div className="text-center py-5">
                            <span>{getNoResourceMessage()}</span>
                        </div>
                    )}
                </div>

                {filteredBlogs?.length > slidesToShow && (
                    <div className="row">
                        <div className="col-12">
                            <ul className="blog__slider_btn list-unstyled justify-content-center">
                                <li className="prev-btn-blog swiper-button-disabled">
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
                                                x={-0.9375}
                                                y={0.9375}
                                                width={59.0625}
                                                height={58.125}
                                                rx="29.0625"
                                                transform="matrix(-1 0 0 1 61.125 3)"
                                                stroke="#0DB02B"
                                                strokeWidth={1.875}
                                            />
                                            <path
                                                d="M50.8125 33C51.3303 33 51.75 33.4197 51.75 33.9375C51.75 34.4553 51.3303 34.875 50.8125 34.875V33.9375V33ZM13.5751 34.6004C13.209 34.2343 13.209 33.6407 13.5751 33.2746L19.5413 27.3084C19.9074 26.9423 20.501 26.9423 20.8671 27.3084C21.2332 27.6745 21.2332 28.2681 20.8671 28.6342L15.5638 33.9375L20.8671 39.2408C21.2332 39.6069 21.2332 40.2005 20.8671 40.5666C20.501 40.9327 19.9074 40.9327 19.5413 40.5666L13.5751 34.6004ZM50.8125 33.9375V34.875H14.238V33.9375V33H50.8125V33.9375Z"
                                                fill="#0DB02B"
                                            />
                                        </svg>
                                    </a>
                                </li>
                                <li className="next-btn-blog">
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
        </section>
    );
};

const RenderBlog = ({ item }) => {
    const router = useRouter();

    return (
        <div className="item__wrap">
            <div className="single__item">
                <div className="img__wrap">
                    <img
                        loading="lazy"
                        className="img-fluid"
                        src={getImageURL(
                            item?.template_fields?.feature_image?.src ||
                                item?.template_fields?.thumbnail_image?.src ||
                                item?.template_fields?.image?.src ||
                                "/upload/media/resources_1_1748408224.png",
                        )}
                        alt={
                            item?.template_fields?.feature_image?.alt ||
                            item?.template_fields?.thumbnail_image?.alt ||
                            item?.template_fields?.image?.alt ||
                            "Resource Image"
                        }
                    />
                </div>
                <div className="content_block">
                    <h5
                        className="h5 heading fs-20 fw-600 text-gradient"
                        dangerouslySetInnerHTML={{
                            __html: cleanSEOTags(item?.template_name),
                        }}
                    />

                    <div className="content__wrap fw-600 fs-20">
                        <p
                            dangerouslySetInnerHTML={{
                                __html: cleanSEOTags(item?.name),
                            }}
                        />
                    </div>

                    <div
                        className="publish__date"
                        dangerouslySetInnerHTML={{
                            __html: cleanSEOTags(item?.publish_date),
                        }}
                    />

                    <div className="btn-group">
                        <Button
                            role="button"
                            label="Read more"
                            href={item?.slug}
                            onClick={(e) => {
                                e.preventDefault();
                                router.push(item?.slug);
                            }}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};
