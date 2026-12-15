"use client";

import { useState } from "react";
import { getImageURL } from "@/lib";
import { EssIcon } from "./ess-icons";
import { essArt } from "./ess-art";
import { ESS_ANCHORS, asList, parseLines } from "./utils";
import { EssMediaPanel, mediaSrc, toMediaItem } from "./media-panel";

const TABS = [
    { id: "overview", label: "Overview" },
    { id: "features", label: "Features" },
    { id: "specs", label: "Specifications" },
    { id: "apps", label: "Applications" },
];

const ProductVisual = ({ product, small = false }) => {
    const src = product?.image?.src ? getImageURL(product.image.src) : "";
    if (src) return <img src={src} alt={product?.image?.alt || product?.name || ""} />;
    if (!product?.art) return null;
    return (
        <span
            className={small ? "ess_art ess_art_small" : "ess_art"}
            dangerouslySetInnerHTML={{ __html: essArt(product.art) }}
        />
    );
};

// CMS: { title, description, list: [product], powers_title, powers }
// product: { name, short, tagline, image, art, video, summary, key_values, features, specs, applications }
export const EssProducts = ({ data = {}, slug = "ess_products" }) => {
    const { title = "", description = "", powers_title = "" } = data;
    const products = asList(data?.list).filter((p) => p?.name);
    const powers = parseLines(data?.powers);
    const [current, setCurrent] = useState(0);
    const [tab, setTab] = useState("overview");

    if (!products.length) return null;
    const product = products[Math.min(current, products.length - 1)];
    const keyValues = parseLines(product.key_values);
    const features = parseLines(product.features);
    const specs = parseLines(product.specs);
    const apps = parseLines(product.applications).map((a) => a[0]);

    const select = (idx) => {
        setCurrent(idx);
        setTab("overview");
    };

    return (
        <section className="ess_section ess_products" id={ESS_ANCHORS.products} data-slug={slug}>
            <div className="custom-container">
                <div className="ess_head">
                    <h2 className="ess_title" dangerouslySetInnerHTML={{ __html: title }} />
                    {description && (
                        <p className="ess_lead" dangerouslySetInnerHTML={{ __html: description }} />
                    )}
                </div>

                <div className="ess_products_grid">
                    <div className="ess_product_list" role="tablist" aria-label="Products">
                        {products.map((p, idx) => (
                            <button
                                key={idx}
                                role="tab"
                                aria-selected={idx === current}
                                className="ess_product_pick"
                                onClick={() => select(idx)}
                            >
                                <span className="ess_product_thumb">
                                    <ProductVisual product={p} small />
                                </span>
                                <span>
                                    <b>{p.name}</b>
                                    {p.short && <small>{p.short}</small>}
                                </span>
                            </button>
                        ))}
                    </div>

                    <div className="ess_card ess_product_main">
                        <div className="ess_product_stage">
                            <div className="ess_product_visual">
                                <ProductVisual product={product} />
                            </div>
                            {keyValues.length > 0 && (
                                <div className="ess_keyvals">
                                    {keyValues.map(([value, label], idx) => (
                                        <span key={idx}>
                                            <b>{value}</b> {label}
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="ess_product_info">
                            <h3>{product.name}</h3>
                            {product.tagline && <p className="ess_tagline">{product.tagline}</p>}

                            <div className="ess_tabs" role="tablist" aria-label="Product details">
                                {TABS.map((t) => (
                                    <button
                                        key={t.id}
                                        role="tab"
                                        aria-selected={tab === t.id}
                                        onClick={() => setTab(t.id)}
                                    >
                                        {t.label}
                                    </button>
                                ))}
                            </div>

                            {tab === "overview" && (
                                <div className="ess_tab_body">
                                    {product.summary && (
                                        <p dangerouslySetInnerHTML={{ __html: product.summary }} />
                                    )}
                                    <div className="ess_feature_grid">
                                        {features.slice(0, 4).map(([icon, name, note], idx) => (
                                            <div className="ess_feature" key={idx}>
                                                <EssIcon name={icon} />
                                                <span>
                                                    <b>{name}</b>
                                                    {note && <small>{note}</small>}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                    {mediaSrc(product.video) && (
                                        <EssMediaPanel
                                            className="ess_product_video"
                                            items={[toMediaItem(`${product.name}: product video`, product.video, "play")]}
                                        />
                                    )}
                                </div>
                            )}

                            {tab === "features" && (
                                <div className="ess_tab_body">
                                    <div className="ess_feature_grid">
                                        {features.map(([icon, name, note], idx) => (
                                            <div className="ess_feature" key={idx}>
                                                <EssIcon name={icon} />
                                                <span>
                                                    <b>{name}</b>
                                                    {note && <small>{note}</small>}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {tab === "specs" && (
                                <div className="ess_tab_body">
                                    <table className="ess_specs">
                                        <tbody>
                                            {specs.map(([label, value], idx) => (
                                                <tr key={idx}>
                                                    <th scope="row">{label}</th>
                                                    <td>{value || "To be confirmed"}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}

                            {tab === "apps" && (
                                <div className="ess_tab_body">
                                    <ul className="ess_chips">
                                        {apps.map((a, idx) => (
                                            <li key={idx}>{a}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {powers.length > 0 && (
                    <div className="ess_card ess_strip">
                        {powers_title && <h4>{powers_title}</h4>}
                        {powers.map(([icon, text], idx) => (
                            <span key={idx}>
                                <EssIcon name={icon} />
                                {text}
                            </span>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
};
