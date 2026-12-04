"use client";
import { CommonContextProvider } from "@/contexts";
import { CommonFooter, CommonHeader } from "@/components";

export const PagesLayout = ({
    sectionsData,
    headerData,
    footerData,
    children,
    otherData,
    whatssAppConfig,
    standalone = false,
}) => {

    return (
        <>
            <CommonContextProvider {...otherData}>
                {!standalone && <CommonHeader data={headerData} />}

                {children}

                {!standalone && <CommonFooter data={footerData} />}


            </CommonContextProvider>
        </>
    );
};