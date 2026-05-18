import { PUBLIC_SERVER_URL } from "@/config/variables";
import { isEmpty } from "lodash";

export const fetchUrlGenerator = async (
    isApi = true,
    endpoint = "",
    params = {},
) => {
    try {
        let url = PUBLIC_SERVER_URL;

        if (!!isApi) {
            url += "/api";
        }

        if (!!endpoint && typeof endpoint === "string") {
            url += endpoint;
        }

        if (!isEmpty(params)) {
            url += "/?" + new URLSearchParams(params);
        }

        return url;
    } catch (error) {
        throw new Error(error?.message || "Unexpected error");
    }
};

export const currencyFormat = (price = 0) => {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 0,
    }).format(price);
};

export const cleanSEOTags = (text) => {
    return text?.replace(/<\/?[^>]+(>|$)/g, "");
};

export const stripHtml = (text = "") =>
    text.replace(/<\/?[^>]+(>|$)/g, "").trim();
