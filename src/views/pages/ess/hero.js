"use client";

import { getImageURL } from "@/lib";
import { EssIcon } from "./ess-icons";
import { essArt } from "./ess-art";
import { ESS_ANCHORS, asList, toAnchor } from "./utils";

// Page intro. CMS: { title, description, image, list: [{ title, description, anchor }] }
export const EssHero = ({ data = {}, slug = "ess_hero" }) => {
    const { title = "", description = "", image } = data;
    const cards = asList(data?.list).filter((c) => c?.title);
    const imgSrc = image?.src ? getImageURL(image.src) : "";

    return (
        <section className="ess_section ess_hero" id={ESS_ANCHORS.home} data-slug={slug}>
            <div className="custom-container">
                <div className="ess_hero_row">
                    <div className="ess_hero_text">
                        <h1
                            className="ess_hero_title"
                            dangerouslySetInnerHTML={{ __html: title }}
                        />
                        {description && (
                            <p
                                className="ess_lead"
                                dangerouslySetInnerHTML={{ __html: description }}
                            />
                        )}
                        {cards.length > 0 && (
                            <div className="ess_hero_cards">
                                {cards.map((card, idx) => (
                                    <a
                                        key={idx}
                                        className="ess_hero_card"
                                        href={card.anchor ? `#${toAnchor(card.anchor)}` : undefined}
                                    >
                                        <span className="ess_hero_num">{idx + 1}</span>
                                        <span className="ess_hero_card_text">
                                            <b>{card.title}</b>
                                            {card.description && <span>{card.description}</span>}
                                        </span>
                                        <EssIcon name="arrow" className="ess_hero_arrow" />
                                    </a>
                                ))}
                            </div>
                        )}
                    </div>
                    <div className="ess_hero_visual">
                        {imgSrc ? (
                            <img src={imgSrc} alt={image?.alt || ""} />
                        ) : (
                            <div className="ess_hero_art">
                                <span dangerouslySetInnerHTML={{ __html: essArt("resi") }} />
                                <span dangerouslySetInnerHTML={{ __html: essArt("cabinet") }} />
                                <span dangerouslySetInnerHTML={{ __html: essArt("container") }} />
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
};
