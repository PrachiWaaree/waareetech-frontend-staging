"use client";
import { getImageURL } from "@/lib";

export const CommonFooter = ({ data = {} }) => {
    const {
        copyright,
        list = [],
        content_no,
        email,
        address,
        logo,
        icon,
        ["social-link"]: socialLinks = [],
        terms_conditions,
        privacy_policy,
    } = data;

    function resolveLinkProps(link) {
        if (!link) {
            return {
                href: "#",
                target: undefined,
                rel: undefined,
            };
        }
        let href = "#";
        let target;
        let rel;
        if (link.url_type === "internal") {
            href = link.url ? `/${link.url.replace(/^\/+/, "")}` : "#";
            target = link.open_new_tab === "yes" ? "_blank" : undefined;
            rel =
                link.open_new_tab === "yes" ? "noopener noreferrer" : undefined;
        } else if (link.url_type === "external") {
            href = link.url || "#";
            target = "_blank";
            rel = "noopener noreferrer";
        } else {
            href = link.url || "#";
            target = link.open_new_tab === "yes" ? "_blank" : undefined;
            rel =
                link.open_new_tab === "yes" ? "noopener noreferrer" : undefined;
        }
        return { href, target, rel };
    }

    return (
        <>
            <footer className="footer">
                <div className="custom-container">
                    <div className="row footer-row">
                        <div className="col col-12 col-md-12 col-lg-3 col-xl-3 footer-left-col">
                            <div className="footer_company_info">
                                <div className="footer_logo">
                                    <a href="/">
                                        <img
                                            className="img-fluid"
                                            src={getImageURL(logo?.src)}
                                            alt={logo?.alt || "Waare RTL"}
                                        />
                                    </a>
                                </div>
                                <div className="footer_bottom">
                                    <div className="address">
                                        <ul className="address_list">
                                            <li>
                                                <div className="address_content fs-16">
                                                    <h5 className="h5 heading text-white fs-16 fw-600">
                                                        Registered Office
                                                    </h5>
                                                    <div className="content_wrap fs-16">
                                                        <p>{address}</p>
                                                    </div>
                                                </div>
                                            </li>
                                            <li>
                                                <div className="address_content fs-16">
                                                    <h5 className="h5 heading text-white fs-16 fw-600">
                                                        Contact Us
                                                    </h5>
                                                    <div className="footer_call">
                                                        Toll Free -{" "}
                                                        <a
                                                            href={`tel:${content_no}`}
                                                        >
                                                            {content_no}
                                                        </a>
                                                    </div>
                                                    <div className="footer_email">
                                                        Email -{" "}
                                                        <a
                                                            href={`mailto:${email}`}
                                                        >
                                                            {email}
                                                        </a>
                                                    </div>
                                                </div>
                                            </li>
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* {list.map((section, idx) => (
                            <div
                                className="col col-6 col-sm-4 col-md col-lg-auto col-xl"
                                key={section.title || idx}
                            >
                                <div className="footer__nav">
                                    {section.title && (
                                        <h5 className="h5 heading text-white fs-18 fw-500">
                                            {section.title}
                                        </h5>
                                    )}
                                    {Array.isArray(section.list) && (
                                        <ul className="footer_top_menu">
                                            {section.list.map((item, i) => (
                                                <li
                                                    className=""
                                                    key={item.title || i}
                                                >
                                                    <a
                                                        {...getLinkProps(
                                                            item.link
                                                        )}
                                                    >
                                                        {item?.title}
                                                    </a>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                            </div>
                        ))} */}

                        {Array.isArray(list) &&
                            list.map((item, index) => (
                                <div
                                    className="col col-6 col-sm-4 col-md col-lg-auto col-xl"
                                    key={index.title || index}
                                >
                                    <div className="footer__nav">
                                        <h5 className="h5 heading text-white fs-18 fw-500">
                                            {item?.title}
                                        </h5>
                                        <ul className="footer_top_menu">
                                            {Array.isArray(item?.list) &&
                                                item.list.map(
                                                    (list_item, idx) => {
                                                        const { title, link } =
                                                            list_item || {};
                                                        const {
                                                            href,
                                                            target,
                                                            rel,
                                                        } =
                                                            resolveLinkProps(
                                                                link
                                                            );
                                                        return (
                                                            <li key={idx}>
                                                                <a
                                                                    href={href}
                                                                    target={
                                                                        target
                                                                    }
                                                                    rel={rel}
                                                                >
                                                                    {title}
                                                                </a>
                                                            </li>
                                                        );
                                                    }
                                                )}
                                        </ul>
                                    </div>
                                </div>
                            ))}
                    </div>
                    <div className="seperator border--solid" />
                    <div className="row align-items-center copyright__row">
                        <div className="col-12 col-md-5">
                            <div className="social__menu">
                                <div className="heading fs-16 fw-500 text-white">
                                    Follow us on
                                </div>
                                <ul className="followus_menu">
                                    {Array.isArray(socialLinks) &&
                                        socialLinks.map((item, index) => {
                                            const { icon, link } = item || {};
                                            const { href, target, rel } =
                                                resolveLinkProps(link);
                                            return (
                                                <li key={index}>
                                                    <a
                                                        href={href}
                                                        target={target}
                                                        rel={rel}
                                                    >
                                                        <img
                                                            className="img-fluid"
                                                            src={getImageURL(
                                                                icon?.src
                                                            )}
                                                            alt={icon?.alt}
                                                        />
                                                    </a>
                                                </li>
                                            );
                                        })}
                                </ul>
                            </div>
                        </div>
                        <div className="col-12 col-md-7">
                            <div className="copyright fs-18 fw-600 text-white d-flex">
                                <ul>
                                    {terms_conditions && (
                                        <li>
                                            <a
                                                href={terms_conditions.url}
                                                target={
                                                    terms_conditions.open_new_tab ===
                                                    "yes"
                                                        ? "_blank"
                                                        : "_self"
                                                }
                                                rel={
                                                    terms_conditions.open_new_tab ===
                                                    "yes"
                                                        ? "noopener noreferrer"
                                                        : undefined
                                                }
                                            >
                                                Terms &amp; Conditions
                                            </a>
                                        </li>
                                    )}
                                    {privacy_policy && (
                                        <li>
                                            <a
                                                href={privacy_policy.url}
                                                target={
                                                    privacy_policy.open_new_tab ===
                                                    "yes"
                                                        ? "_blank"
                                                        : "_self"
                                                }
                                                rel={
                                                    privacy_policy.open_new_tab ===
                                                    "yes"
                                                        ? "noopener noreferrer"
                                                        : undefined
                                                }
                                            >
                                                Privacy Policy
                                            </a>
                                        </li>
                                    )}
                                </ul>
                                <p>{copyright}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </footer>
        </>
    );
};
