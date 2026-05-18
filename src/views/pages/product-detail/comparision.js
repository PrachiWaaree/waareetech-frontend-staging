"use client";
import { Button } from "@/components";
import { getImageURL } from "@/lib";
import { currencyFormat } from "@/utilities";
import React, { useState } from "react";

const TABLE_FIELDS = [
    { label: "Price", key: "price", isPrice: true },
    { label: "SKU", key: "sku" },
    { label: "Weight", key: "weight" },
    { label: "Width", key: "width" },
    { label: "Height", key: "height" },
    { label: "Depth", key: "depth" },
];

export const ProductPageComparision = ({
    data = {},
    slug = "product_comparison",
}) => {
    const { title, description, image, product_comparison_list = [] } = data;

    const productList = Array.isArray(product_comparison_list)
        ? product_comparison_list
        : product_comparison_list?.list || [];

    const [selectedIndexes, setSelectedIndexes] = useState([0, 1]);

    const handleSelect = (colIdx, e) => {
        const idx = Number(e.target.value);
        if (!isNaN(idx)) {
            setSelectedIndexes((prev) => {
                const updated = [...prev];
                updated[colIdx] = idx;
                if (updated[0] === updated[1]) {
                    const nextIdx = productList.findIndex((_, i) => i !== idx);
                    updated[colIdx === 0 ? 1 : 0] =
                        nextIdx !== -1 ? nextIdx : idx;
                }
                return updated;
            });
        }
    };

    const selectedProducts = selectedIndexes.map(
        (idx) => productList[idx] || {}
    );

    const getProductImage = (product) => {
        if (product?.thumbnail_image?.src) {
            return {
                src: getImageURL(product.thumbnail_image.src),
                alt: product.thumbnail_image.alt || product.name || "",
            };
        }
        if (product?.product_image?.src) {
            return {
                src: getImageURL(product.product_image.src),
                alt: product.product_image.alt || product.name || "",
            };
        }
        return { src: "", alt: "" };
    };

    const getButtonData = (product) => {
        if (product?.template_fields?.button) {
            return product.template_fields.button;
        }
        if (product?.shop_buy_link) {
            return {
                title: "Shop Now",
                ...product.shop_buy_link,
            };
        }
        if (product?.quote_cta) {
            return {
                title: product.quote_cta.title || "Request A Quote",
                ...product.quote_cta,
            };
        }
        return null;
    };

    const getButtonHref = (button) => {
        if (!button) return "#";
        if (button.url_type === "external") {
            return button?.url || button?.external_url || "#";
        }
        return button?.url || "#";
    };

    const getButtonTarget = (button) => {
        if (!button) return undefined;
        if (button.open_new_tab === "yes") return "_blank";
        return undefined;
    };

    const getFieldValue = (product, fieldKey) => {
        if (!product) return "-";

        if (product.template_fields && product.template_fields[fieldKey]) {
            return product.template_fields[fieldKey];
        }

        if (product[fieldKey]) {
            return product[fieldKey];
        }

        return "-";
    };

    return (
        <>
            {product_comparison_list?.length >= 2 && (
                <section className="product_comparison" id={slug}>
                    <div className="custom-container">
                        <div className="row">
                            <div className="col-md-12 col-lg-4 col-xl-6">
                                <div className="section_header">
                                    <h4
                                        className="heading fs-48 fw-300"
                                        dangerouslySetInnerHTML={{
                                            __html: title,
                                        }}
                                    />

                                    <div className="content__wrap">
                                        <p
                                            dangerouslySetInnerHTML={{
                                                __html: description,
                                            }}
                                        />
                                    </div>
                                </div>
                                <div className="product_comparison_left_img">
                                    <img
                                        src={getImageURL(image?.src || "")}
                                        alt={image?.alt || ""}
                                    />
                                </div>
                            </div>
                            <div className="col-md-12 col-lg-8 col-xl-6">
                                <div className="product_comparison_table_main">
                                    <div className="table-responsive">
                                        <table>
                                            <thead>
                                                <tr>
                                                    <th />
                                                    {[0, 1]?.map((colIdx) => (
                                                        <th key={colIdx}>
                                                            <div className="select_part_comparison">
                                                                <select
                                                                    className="form-field"
                                                                    name={`options${colIdx}`}
                                                                    required=""
                                                                    value={
                                                                        selectedIndexes[
                                                                            colIdx
                                                                        ]
                                                                    }
                                                                    onChange={(
                                                                        e
                                                                    ) =>
                                                                        handleSelect(
                                                                            colIdx,
                                                                            e
                                                                        )
                                                                    }
                                                                >
                                                                    {productList?.map(
                                                                        (
                                                                            product,
                                                                            idx
                                                                        ) => (
                                                                            <option
                                                                                key={
                                                                                    product?.id ||
                                                                                    idx
                                                                                }
                                                                                value={
                                                                                    idx
                                                                                }
                                                                                disabled={
                                                                                    selectedIndexes[
                                                                                        (colIdx +
                                                                                            1) %
                                                                                            2
                                                                                    ] ===
                                                                                    idx
                                                                                }
                                                                            >
                                                                                {product?.name ||
                                                                                    `Product ${
                                                                                        idx +
                                                                                        1
                                                                                    }`}
                                                                            </option>
                                                                        )
                                                                    )}
                                                                </select>
                                                            </div>
                                                        </th>
                                                    ))}
                                                </tr>
                                            </thead>
                                            <tbody>
                                                <tr>
                                                    <td></td>
                                                    {[0, 1]?.map((colIdx) => {
                                                        const product =
                                                            selectedProducts[
                                                                colIdx
                                                            ];
                                                        const img = product
                                                            ?.template_fields
                                                            ?.thumbnail_image
                                                            ?.src
                                                            ? getImageURL(
                                                                  product
                                                                      .template_fields
                                                                      .thumbnail_image
                                                                      .src
                                                              )
                                                            : "";

                                                        return (
                                                            <td key={colIdx}>
                                                                <div className="compare_img">
                                                                    {img ? (
                                                                        <img
                                                                            src={
                                                                                img
                                                                            }
                                                                            alt={
                                                                                product?.name ||
                                                                                "Product"
                                                                            }
                                                                        />
                                                                    ) : (
                                                                        <div
                                                                            style={{
                                                                                width: 100,
                                                                                height: 100,
                                                                                background:
                                                                                    "#eee",
                                                                                display:
                                                                                    "flex",
                                                                                alignItems:
                                                                                    "center",
                                                                                justifyContent:
                                                                                    "center",
                                                                                color: "#666",
                                                                            }}
                                                                        >
                                                                            No
                                                                            Image
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </td>
                                                        );
                                                    })}
                                                </tr>
                                                {TABLE_FIELDS?.map((field) => (
                                                    <tr key={field.key}>
                                                        <td>
                                                            <span>
                                                                {field?.label}
                                                                {field?.isPrice
                                                                    ? ":"
                                                                    : ""}
                                                            </span>
                                                        </td>
                                                        {[0, 1]?.map(
                                                            (colIdx) => {
                                                                const product =
                                                                    selectedProducts[
                                                                        colIdx
                                                                    ];

                                                                if (
                                                                    field?.isPrice
                                                                ) {
                                                                    const mrp =
                                                                        getFieldValue(
                                                                            product,
                                                                            "mrp"
                                                                        );
                                                                    const price =
                                                                        getFieldValue(
                                                                            product,
                                                                            "price"
                                                                        );

                                                                    return (
                                                                        <td
                                                                            key={
                                                                                colIdx
                                                                            }
                                                                        >
                                                                            <div className="mrp_part_comparison">
                                                                                <div className="cut_price">
                                                                                    MRP:{" "}
                                                                                    {mrp !==
                                                                                    "-"
                                                                                        ? currencyFormat(
                                                                                              mrp
                                                                                          )
                                                                                        : "-"}
                                                                                </div>

                                                                                <div className="final_price">
                                                                                    {
                                                                                        price
                                                                                    }
                                                                                </div>
                                                                            </div>
                                                                        </td>
                                                                    );
                                                                }

                                                                const fieldValue =
                                                                    getFieldValue(
                                                                        product,
                                                                        field?.key
                                                                    );

                                                                return (
                                                                    <td
                                                                        key={
                                                                            colIdx
                                                                        }
                                                                        className="px-6 py-4 text-gray-700"
                                                                    >
                                                                        {
                                                                            fieldValue
                                                                        }
                                                                    </td>
                                                                );
                                                            }
                                                        )}
                                                    </tr>
                                                ))}
                                                <tr>
                                                    <td />
                                                    {[0, 1]?.map((colIdx) => {
                                                        const product =
                                                            selectedProducts[
                                                                colIdx
                                                            ];

                                                        const button =
                                                            getButtonData(
                                                                product
                                                            );

                                                        console.log(button);
                                                        if (!button)
                                                            return (
                                                                <td
                                                                    key={colIdx}
                                                                ></td>
                                                            );
                                                        return (
                                                            <td key={colIdx}>
                                                                <div className="btn-group">
                                                                    <Button
                                                                        label={
                                                                            button?.title ||
                                                                            "Shop Now"
                                                                        }
                                                                        href={getButtonHref(
                                                                            button
                                                                        )}
                                                                        target={getButtonTarget(
                                                                            button
                                                                        )}
                                                                    />
                                                                </div>
                                                            </td>
                                                        );
                                                    })}
                                                </tr>
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            )}
        </>
    );
};
