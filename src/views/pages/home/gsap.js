"use client";

import gsap from "gsap";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";

function decodeHTMLEntities(str) {
    if (!str) return "";
    const txt = document.createElement("textarea");
    txt.innerHTML = str;
    return txt.value;
}

export const HomePageGsap = ({ data = {}, slug = "gsap_text" }) => {
    const { text } = data;

    const contentRef = useRef(null);

    useGSAP(
        () => {
            const textElement = contentRef.current.querySelector(
                ".scroll-color-change p"
            );
            if (!textElement) return;

            const text = textElement.textContent;
            const chars = text
                .split("")
                .map((char) => `<span>${char}</span>`)
                .join("");
            textElement.innerHTML = chars;

            const charSpans = textElement.querySelectorAll("span");

            gsap.from(charSpans, {
                scrollTrigger: {
                    trigger: textElement,
                    start: "top 85%",
                    end: "bottom 20%",
                    scrub: true,
                },
                color: "rgba(0, 0, 0, 0.25)",
                stagger: 1,
                duration: 1,
            });
        },
        { scope: contentRef, dependencies: [text] }
    );

    return (
        <>
            <section
                className="about_bringing_section"
                ref={contentRef}
                id={slug}
            >
                <div className="custom-container">
                    <div className="row">
                        <div className="col-12">
                            <div className="about_bringing_area">
                                <div className="about_bringing_content">
                                    <div className="row">
                                        <div className="col-12 col-md-12 col-lg-12 col-xl-12">
                                            <div className="about_bringing_header split-lines scroll-color-change fs-48 fw-300 text-center">
                                                <p
                                                    dangerouslySetInnerHTML={{
                                                        __html: text,
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
};
