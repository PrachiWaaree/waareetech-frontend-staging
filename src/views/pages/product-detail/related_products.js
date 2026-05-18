"use client";

import { Autoplay, Controller, EffectFade } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import { useState, useMemo } from "react";
import { Button } from "@/components";
import { getImageURL, openLink, useSwiperSliderOptions } from "@/lib";

export const ProductPagerelatedProducts = ({
    data = {},
    slug = "related_products",
}) => {
    const {
        title = "Related Products",
        description = "",
        button = {},
        related_products = [],
    } = data;

    const [firstSlider, setFirstSlider] = useState(null);
    const [secondSlider, setSecondSlider] = useState(null);

    const relatedProductsSlider1 = useMemo(
        () => related_products || [],
        [related_products]
    );
    const relatedProductsSlider2 = useMemo(() => {
        if (!related_products || related_products.length < 2)
            return related_products || [];
        return [...related_products.slice(1), related_products[0]];
    }, [related_products]);

    const { nextSlide, prevSlide, options } = useSwiperSliderOptions({
        slidesPerView: "auto",
        noSwiping: false,
        onSwiper: setFirstSlider,
        controller: {
            control: secondSlider,
        },
        modules: [Controller],
        loop: true,
        noSwipingClass: "img_wrap",
    });

    const { options: secondSliderOptions } = useSwiperSliderOptions({
        slidesPerView: 2,
        initialSlide: 1,
        loop: true,
        modules: [Controller],
        onSwiper: setSecondSlider,
        controller: {
            control: firstSlider,
        },
        spaceBetween: "12px",
        breakpoints: {
            991: {
                slidesPerView: 1,
            },
            1200: {
                slidesPerView: 2,
            },
        },
    });

    const getProductUrl = (slug) => {
        if (!slug) return "#";
        if (slug.startsWith("/")) {
            return `/product${slug}`;
        }
        return `/product/${slug}`;
    };

    const getButtonHref = (btn) => {
        if (!btn) return "#";
        if (btn.url_type === "external") return btn.url || "#";
        if (btn.url_type === "internal") {
            if (!btn.url) return "/";
            return btn.url.startsWith("/") ? btn.url : `/${btn.url}`;
        }
        return btn.url || "#";
    };

    const getButtonTarget = (btn) => {
        if (!btn) return undefined;
        return btn.open_new_tab === "yes" ? "_blank" : undefined;
    };

    return (
        <section className="product__section detail_related_product" id={slug}>
            <div className="custom-container">
                <div className="row">
                    <div className="col-12 col-md-5 col-lg-4 col-xl-3">
                        <div className="product__data">
                            <h3
                                className="h3 heading fs-36 fw-500"
                                dangerouslySetInnerHTML={{ __html: title }}
                            />
                            <div className="content_wrap">
                                <p
                                    dangerouslySetInnerHTML={{
                                        __html: description,
                                    }}
                                />
                            </div>
                            {button?.title && (
                                <div className="btn-group">
                                    <Button
                                        label={button?.title}
                                        href={
                                            button?.url
                                                ? button?.url?.startsWith(
                                                      "#"
                                                  ) ||
                                                  button?.url?.startsWith("/")
                                                    ? button?.url
                                                    : `/${button?.url}`
                                                : "#"
                                        }
                                        target={
                                            button?.open_new_tab === "yes"
                                                ? "_blank"
                                                : "_self"
                                        }
                                        onClick={(e) => {
                                            e.preventDefault();
                                            openLink(
                                                button?.url,
                                                null,
                                                false,
                                                button?.open_new_tab === "yes"
                                            );
                                        }}
                                    />
                                </div>
                            )}
                        </div>
                    </div>
                    <div className="col-12 col-md-7 col-lg-8 col-xl-9">
                        <div className="product__slider_wrap row">
                            <div className="col-12 col-md-12 col-lg-7 col-xl-6">
                                <div className="row">
                                    <div className="col-12 col-md-2 col-lg-2">
                                        <div className="slider__btn_col">
                                            <div className="slider__btn_wrapper">
                                                <ul className="product__slider_btn">
                                                    <li className="prev-btn-product prev-btn-product-1">
                                                        <a
                                                            href="#"
                                                            onClick={(e) => {
                                                                e.preventDefault();
                                                                prevSlide();
                                                            }}
                                                        >
                                                            <svg
                                                                width={87}
                                                                height={87}
                                                                viewBox="0 0 87 87"
                                                                fill="none"
                                                                xmlns="http://www.w3.org/2000/svg"
                                                            >
                                                                <rect
                                                                    x={-0.896552}
                                                                    y={0.896552}
                                                                    width={76.2069}
                                                                    height={76.2069}
                                                                    rx="38.1034"
                                                                    transform="matrix(-1 0 0 1 80.7069 4.5)"
                                                                    stroke="currentColor"
                                                                    strokeWidth={1.7931}
                                                                />
                                                                <path
                                                                    d="M60.9824 43.0517C61.4776 43.0517 61.879 43.4531 61.879 43.9482C61.879 44.4434 61.4776 44.8448 60.9824 44.8448V43.9482V43.0517ZM25.3715 44.5822C25.0213 44.2321 25.0213 43.6644 25.3715 43.3143L31.0771 37.6087C31.4272 37.2585 31.9949 37.2585 32.345 37.6087C32.6951 37.9588 32.6951 38.5265 32.345 38.8766L27.2733 43.9482L32.345 49.0199C32.6951 49.37 32.6951 49.9377 32.345 50.2878C31.9949 50.6379 31.4272 50.6379 31.0771 50.2878L25.3715 44.5822ZM60.9824 43.9482V44.8448H26.0054V43.9482V43.0517H60.9824V43.9482Z"
                                                                    fill="currentColor"
                                                                />
                                                            </svg>
                                                        </a>
                                                    </li>
                                                    <li className="next-btn-product next-btn-product-1">
                                                        <a
                                                            href="#"
                                                            onClick={(e) => {
                                                                e.preventDefault();
                                                                nextSlide();
                                                            }}
                                                        >
                                                            <svg
                                                                width={87}
                                                                height={87}
                                                                viewBox="0 0 87 87"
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
                                                                    strokeWidth={1.7931}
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
                                    <div className="col-12 col-md-10 col-lg-10 slider__left">
                                        <Swiper {...options}>
                                            {relatedProductsSlider1?.map(
                                                (item, idx) => (
                                                    <SwiperSlide
                                                        key={item.id || idx}
                                                    >
                                                        <div className="product__slider_for product__slider_for_1">
                                                            <div className="item__wrap">
                                                                <div className="single__item">
                                                                    <div className="img_wrap">
                                                                        <div className="product__img_slider product__img_slider_1">
                                                                            <img
                                                                                className="img-fluid"
                                                                                src={getImageURL(
                                                                                    item
                                                                                        ?.template_fields
                                                                                        ?.thumbnail_image
                                                                                        ?.src ||
                                                                                        item
                                                                                            ?.template_fields
                                                                                            ?.product_image
                                                                                            ?.src
                                                                                )}
                                                                                alt={
                                                                                    item
                                                                                        ?.template_fields
                                                                                        ?.thumbnail_image
                                                                                        ?.alt ||
                                                                                    item
                                                                                        ?.template_fields
                                                                                        ?.product_image
                                                                                        ?.alt ||
                                                                                    item?.name
                                                                                }
                                                                            />
                                                                        </div>
                                                                    </div>
                                                                    <div className="content_block text-center">
                                                                        <div className="content_head">
                                                                            <h3 className="h3 heading fs-36 fw-500 text-white">
                                                                                {
                                                                                    item?.name
                                                                                }
                                                                            </h3>
                                                                        </div>
                                                                        <div className="content_wrap fw-500 text-white">
                                                                            <p>
                                                                                {item
                                                                                    ?.template_fields
                                                                                    ?.description ||
                                                                                    item
                                                                                        ?.meta
                                                                                        ?.description}
                                                                            </p>
                                                                        </div>
                                                                        {item
                                                                            ?.template_fields
                                                                            ?.button
                                                                            ?.title && (
                                                                            <Button
                                                                                label={
                                                                                    item
                                                                                        .template_fields
                                                                                        .button
                                                                                        .title
                                                                                }
                                                                                href={getButtonHref(
                                                                                    item
                                                                                        ?.template_fields
                                                                                        ?.button
                                                                                )}
                                                                                target={getButtonTarget(
                                                                                    item
                                                                                        ?.template_fields
                                                                                        ?.button
                                                                                )}
                                                                            />
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </SwiperSlide>
                                                )
                                            )}
                                        </Swiper>
                                    </div>
                                </div>
                            </div>

                            <div className="col-12 col-md-4 col-lg-5 col-xl-6 slider__right">
                                <div
                                    className="product__slider_sm
"
                                >
                                    <Swiper {...secondSliderOptions}>
                                        {relatedProductsSlider2?.map(
                                            (item, idx) => (
                                                <SwiperSlide
                                                    key={item.id || idx}
                                                >
                                                    <div
                                                        className={`product__slider_nav product__slider_nav_${
                                                            idx + 1
                                                        }`}
                                                    >
                                                        <div className="item__wrap">
                                                            <div className="single__item">
                                                                <div className="img_wrap">
                                                                    <img
                                                                        className="img-fluid"
                                                                        src={getImageURL(
                                                                            item
                                                                                ?.template_fields
                                                                                ?.product_image
                                                                                ?.src ||
                                                                                item
                                                                                    ?.template_fields
                                                                                    ?.thumbnail_image
                                                                                    ?.src
                                                                        )}
                                                                        alt={
                                                                            item
                                                                                ?.template_fields
                                                                                ?.product_image
                                                                                ?.alt ||
                                                                            item
                                                                                ?.template_fields
                                                                                ?.thumbnail_image
                                                                                ?.alt ||
                                                                            item?.name
                                                                        }
                                                                    />
                                                                </div>
                                                                <div className="content_block text-center">
                                                                    <div className="content_head">
                                                                        <h3 className="h3 heading fs-28 fw-500">
                                                                            {
                                                                                item?.name
                                                                            }
                                                                        </h3>
                                                                    </div>
                                                                    <div className="content_wrap fw-500">
                                                                        <p>
                                                                            {item
                                                                                ?.template_fields
                                                                                ?.description ||
                                                                                item
                                                                                    ?.meta
                                                                                    ?.description}
                                                                        </p>
                                                                    </div>
                                                                    {item
                                                                        ?.template_fields
                                                                        ?.button
                                                                        ?.title && (
                                                                        <Button
                                                                            label={
                                                                                item
                                                                                    ?.template_fields
                                                                                    ?.button
                                                                                    ?.title
                                                                            }
                                                                            href={getButtonHref(
                                                                                item
                                                                                    ?.template_fields
                                                                                    ?.button
                                                                            )}
                                                                            target={getButtonTarget(
                                                                                item
                                                                                    ?.template_fields
                                                                                    ?.button
                                                                            )}
                                                                        />
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </SwiperSlide>
                                            )
                                        )}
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
