import { AllRoutes } from "@/routes";
import { ApiError } from "./apiError";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL;

const getApiUrl = (url: string) => {
    const baseUrl = BASE_URL?.replace(/\/$/, "") || "/api";
    const path = url.startsWith("/") ? url : `/${url}`;

    return `${baseUrl}${path}`;
};

export async function baseFetch<T>(
    url: string,
    options: RequestInit = {}
): Promise<T> {

    const res = await fetch(getApiUrl(url), {
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
            ...(options.headers || {}),
        },
        ...options,
    });

    let data;

    try {
        data = await res.json();
    } catch {
        data = null;
    }

    if (!res.ok) {
        const isAuthCheck = url.startsWith("/auth/userInfo");

        if (
            res.status === 401 &&
            !isAuthCheck &&
            typeof window !== "undefined" &&
            !window.location.href.includes(AllRoutes.authRoutes.signIn.path)
        ) {
            window.location.href = AllRoutes.authRoutes.signIn.path;
        }

        throw new ApiError(
            data?.message || "Request failed",
            res.status,
            data
        );
    }

    return data as T;
}
