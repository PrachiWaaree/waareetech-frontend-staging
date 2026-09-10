import { NextResponse } from "next/server";

export function middleware(request) {
    const response = NextResponse.next();
    const lang = request.cookies.get("lang");

    if (!lang) {
        response.cookies.set("lang", "en");
    }

    return response;
}
