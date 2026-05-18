"use client";
import { getImageURL } from "@/lib";
import "./error.css";
import { useRouter } from "next/navigation";
import { Button } from "../button";

export const PageNotFound = () => {
    const router = useRouter();
    return (
        <>
            <nav className="navbar white__bg">
                <div className="custom-container">
                    <div className="navbar_wrap">
                        <a
                            className="header_logo"
                            href="/"
                            onClick={(e) => {
                                e.preventDefault();
                                router.push("/");
                            }}
                        >
                            <img
                                className="img-fluid"
                                src={getImageURL(
                                    "/upload/media/image_1_1_1749036191_1762767861.png"
                                )}
                                alt="waree logo"
                            />
                        </a>
                    </div>
                </div>
            </nav>

            <div className="error_inner_main text-center">
                <div className="image-box">
                    <img
                        src={getImageURL(
                            "/upload/media/icon_img_1763115125.png"
                        )}
                        alt="error"
                    />
                </div>
                <Button label="Back to Home" href={"/"} />
            </div>
        </>
    );
};
