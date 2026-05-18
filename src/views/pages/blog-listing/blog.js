"use client";

import { useForm } from "react-hook-form";
import { useEffect, useMemo, useState } from "react";
//
import { POST_REQUEST, cleanSEOTags } from "@/utilities";
import { getAbsoluteURL, getImageURL, openLink } from "@/lib";
import { Button, ErrorMessage, RHFDatePicker } from "@/components";

const getPaginationRange = (current, total, siblingCount = 1) => {
    const totalPageNumbers = siblingCount * 2 + 5;

    if (total <= totalPageNumbers) {
        return Array.from({ length: total }, (_, i) => i + 1);
    }

    const leftSibling = Math.max(current - siblingCount, 1);
    const rightSibling = Math.min(current + siblingCount, total);

    const showLeftEllipsis = leftSibling > 2;
    const showRightEllipsis = rightSibling < total - 1;

    const range = [];

    range.push(1);

    if (showLeftEllipsis) {
        range.push("...");
    }

    for (let i = leftSibling; i <= rightSibling; i++) {
        if (i !== 1 && i !== total) {
            range.push(i);
        }
    }

    if (showRightEllipsis) {
        range.push("...");
    }

    if (total !== 1) {
        range.push(total);
    }

    return range;
};

function getMonthYearFormatted(date) {
    if (!(date instanceof Date) || isNaN(date)) return "";
    const month = date.toLocaleString("en-US", { month: "short" });
    const year = date.getFullYear();
    return `${month}/${year}`;
}

export const BlogListingSection = ({ data = {}, slug = "blog-listing" }) => {
    const { title, description, ["blog-list"]: blogListing } = data;

    const {
        filter_list = [],
        list = [],
        pages = {},
        tag_conditions = [],
    } = blogListing || {};

    const [currentPage, setCurrentPage] = useState(pages?.current_page || 1);
    const [filteredList, setFilteredList] = useState(list || []);
    const [paginationData, setPaginationData] = useState(pages);
    const [selectedDate, setSelectedDate] = useState(null);

    const methods = useForm({
        defaultValues: {
            date: null,
            search: "",
        },
    });

    const { register, watch } = methods;
    useEffect(() => {
        const value = watch("date");
        if (value !== selectedDate) {
            setSelectedDate(value || null);
        }
    }, [watch("date")]);

    const onSubmit = methods.handleSubmit(async (data, props) => {
        let payload = {
            template_id: paginationData?.filters?.template_id,
            page: props?.page || 1,
            limit: paginationData?.filters?.limit,
            tags: {},
            conditions: [],
            tag_conditions: tag_conditions || [],
        };

        Object.entries(data).forEach(([fieldName, fieldValue]) => {
            if (
                fieldName !== "search" &&
                fieldValue !== "all" &&
                fieldName !== "date" &&
                fieldName !== "page"
            ) {
                payload.tags[fieldName] = fieldValue;
            }

            if (fieldName === "search" && !!fieldValue) {
                payload.conditions.push({
                    field: fieldName,
                    operator: "like",
                    value: `${fieldValue}`,
                });
            }

            if (
                fieldName === "date" &&
                fieldValue instanceof Date &&
                !isNaN(fieldValue)
            ) {
                payload.conditions.push({
                    field: "month",
                    operator: "eq",
                    value: fieldValue.toDateString(),
                });
            }
        });

        const url = paginationData?.filters?.url;

        if (url) {
            const response = await POST_REQUEST(url, payload);

            if (response?.pages) {
                openLink("#case_studies_form");
                setPaginationData(response.pages);
                setCurrentPage(response.pages.current_page);
            }

            if (response?.list) {
                setFilteredList(response.list);
            }
        }
    });

    const handleActionClick = async (action = "", value = {}) => {
        if (action === "page") {
            const { page } = value;
            if (page >= 1 && page <= paginationData?.total_pages) {
                await onSubmit({ page });
            }
        }
    };

    const isNextDisabled = paginationData?.total_pages
        ? currentPage >= paginationData.total_pages
        : true;
    const isPrevDisabled = currentPage <= 1;

    useEffect(() => {
        const subscription = watch((value, { name }) => {
            if (name === "date") onSubmit();
        });
        return () => subscription.unsubscribe();
        // eslint-disable-next-line
    }, [watch]);

    const datePlaceholder = useMemo(() => {
        if (selectedDate instanceof Date && !isNaN(selectedDate)) {
            return getMonthYearFormatted(selectedDate);
        }
        return "Select Month/Year";
    }, [selectedDate]);

    return (
        <>
            <section
                className="cs__form_section our_case_studies_sec bl__form_section"
                id={slug}
            >
                <div className="circle lg__circle" />
                <div className="circle sm__circle" />

                <div className="custom-container">
                    <div className="row justify-content-center">
                        <div className="col-12 col-lg-11 col-xl-10">
                            <div
                                className="section_header text-center"
                                id="case_studies_form"
                            >
                                <h1
                                    className="heading fs-72 fw-300"
                                    dangerouslySetInnerHTML={{
                                        __html: cleanSEOTags(title),
                                    }}
                                />
                            </div>
                            <div className="content__wrap fs-20 text-center">
                                <p
                                    dangerouslySetInnerHTML={{
                                        __html: cleanSEOTags(description),
                                    }}
                                />
                            </div>

                            {filter_list.length > 0 && (
                                <form
                                    className="case_studies_form d-flex"
                                    onSubmit={onSubmit}
                                >
                                    {filter_list.map((filter, index) => {
                                        const filterName = filter?.name;
                                        const filterSlug = filter?.slug;
                                        const options = filter?.tags;

                                        return (
                                            !!filterSlug &&
                                            !!options?.length && (
                                                <div
                                                    className="form_field_wrap case_studies_select"
                                                    key={index}
                                                >
                                                    {/* <label
                                                        htmlFor={filterSlug}
                                                        className="sr-only"
                                                    >
                                                        {filterName}
                                                    </label> */}
                                                    <select
                                                        className="form-field"
                                                        name={filterSlug}
                                                        {...register(
                                                            filterSlug,
                                                        )}
                                                        onChange={(e) => {
                                                            register(
                                                                filterSlug,
                                                            )?.onChange(e);
                                                            onSubmit();
                                                        }}
                                                    >
                                                        <option value="all">
                                                            All {filterName}
                                                        </option>
                                                        {options.map((item) => (
                                                            <option
                                                                key={item?.id}
                                                                value={item?.id}
                                                            >
                                                                {item?.name}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>
                                            )
                                        );
                                    })}

                                    <div className="form_field_wrap case_studies_select">
                                        <RHFDatePicker
                                            showMonthYearPicker
                                            dateFormat="MM/yyyy"
                                            methods={methods}
                                            placeholderText={datePlaceholder}
                                            customInput={
                                                <input
                                                    name="date"
                                                    className="form-field"
                                                    placeholder={
                                                        datePlaceholder
                                                    }
                                                    autoComplete="off"
                                                />
                                            }
                                        />
                                    </div>

                                    <div className="form_field_wrap form_search">
                                        <input
                                            className="form-field left-icon"
                                            type="text"
                                            {...register("search")}
                                            placeholder="Search"
                                            onBlur={onSubmit}
                                            onKeyDown={(e) => {
                                                if (e.key === "Enter")
                                                    onSubmit();
                                            }}
                                        />
                                    </div>
                                </form>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            {/* Blog listing */}
            <section className="cs_listing_section our_case_studies_sec bl_listing_section">
                <div className="section_overlay"></div>
                <div className="custom-container">
                    <div className="row justify-content-center">
                        <div className="col-12 col-lg-11 col-xl-10">
                            <div className="cs_list_wrapper d-flex">
                                {filteredList.length ? (
                                    filteredList.map((item, index) => (
                                        <div
                                            key={item?.id || index}
                                            className="item__wrap"
                                        >
                                            <div className="single__item">
                                                <div className="img__wrap">
                                                    <img
                                                        loading="lazy"
                                                        className="img-fluid"
                                                        src={getImageURL(
                                                            item
                                                                ?.template_fields
                                                                ?.feature_image
                                                                ?.src ||
                                                                "/upload/media/resources_1_1748408224.png",
                                                        )}
                                                        alt={
                                                            item
                                                                ?.template_fields
                                                                ?.feature_image
                                                                ?.alt ||
                                                            "Blog Image"
                                                        }
                                                    />
                                                </div>
                                                <div className="content_block">
                                                    <div className="top__block">
                                                        <ul className="h5 heading fs-20 fw-600 list-unstyled">
                                                            <li className="text-gradient">
                                                                Blog
                                                            </li>
                                                            {item?.tag_data?.category?.map(
                                                                (tag) => (
                                                                    <li
                                                                        className="text-gradient"
                                                                        key={
                                                                            tag?.id
                                                                        }
                                                                    >
                                                                        {
                                                                            tag?.name
                                                                        }
                                                                    </li>
                                                                ),
                                                            )}
                                                        </ul>
                                                        <div
                                                            className="publish__date"
                                                            dangerouslySetInnerHTML={{
                                                                __html: cleanSEOTags(
                                                                    item?.publish_date,
                                                                ),
                                                            }}
                                                        />
                                                    </div>
                                                    <div className="content__wrap">
                                                        <h4
                                                            className="heading fw-600 fs-20"
                                                            dangerouslySetInnerHTML={{
                                                                __html: cleanSEOTags(
                                                                    item?.name,
                                                                ),
                                                            }}
                                                        />
                                                        <p
                                                            dangerouslySetInnerHTML={{
                                                                __html: cleanSEOTags(
                                                                    item
                                                                        ?.template_fields
                                                                        ?.short_description,
                                                                ),
                                                            }}
                                                        />
                                                    </div>
                                                    <div className="btn-group">
                                                        <Button
                                                            role="button"
                                                            href={getAbsoluteURL(
                                                                item?.slug ||
                                                                    item
                                                                        ?.template_fields
                                                                        ?.button
                                                                        ?.url ||
                                                                    item
                                                                        ?.template_fields
                                                                        ?.button
                                                                        ?.external_url,
                                                            )}
                                                            label={
                                                                item
                                                                    ?.template_fields
                                                                    ?.button
                                                                    ?.title ||
                                                                "Read More"
                                                            }
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <ErrorMessage>No Blogs Found</ErrorMessage>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
};
