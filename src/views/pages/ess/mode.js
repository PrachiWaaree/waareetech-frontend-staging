"use client";

import { createContext, useContext } from "react";

// true on Experience Centre display (kiosk) pages: pages that contain an
// ess_display section. Sections use it to switch to their display layout.
export const EssDisplayContext = createContext(false);

export const useEssDisplay = () => useContext(EssDisplayContext);
