"use client";

import { ShareHolderRelationDataPage } from "./investor_data";

export const InvestorPageListing = ({ data = {}, slug = "investor_data" }) => {
    const shareholderList = data["shareholder-list"] || [];

    return (
        <>
            {shareholderList?.map((item, idx) => (
                <ShareHolderRelationDataPage key={idx} data={item} />
            ))}
        </>
    );
};