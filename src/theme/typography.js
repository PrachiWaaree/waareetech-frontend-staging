import { Poppins } from "next/font/google";

export const primaryFont = Poppins({
    weight: ["300", "400", "500", "600", "700"],
    subsets: ["latin"],
    display: "swap",
    preload: true,
    variable: "--font-primary",
});
