"use client";
import { CommonContextProvider } from "@/contexts";
import { CommonFooter, CommonHeader } from "@/components";
import { EssDisplayContext } from "@/views/pages/ess/mode";

export const PagesLayout = ({
    sectionsData,
    headerData,
    footerData,
    children,
    otherData,
    whatssAppConfig,
    standalone = false,
    essDisplay = false,
}) => {

    return (
        <>
            <CommonContextProvider {...otherData}>
                {!standalone && <CommonHeader data={headerData} />}

                <EssDisplayContext.Provider value={essDisplay}>{children}</EssDisplayContext.Provider>

                {!standalone && <CommonFooter data={footerData} />}


            </CommonContextProvider>
        </>
    );
};