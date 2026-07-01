import { successResponse } from "@/server/utils/response";

export const POST = async () => {
    const response = successResponse({
        message: "خروج با موفقیت انجام شد",
        status: 200,
    });

    response.cookies.set({
        name: "access_token",
        value: "",
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        path: "/",
        maxAge: 0,
    });

    return response;
};