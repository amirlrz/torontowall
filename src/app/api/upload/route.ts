import { NextRequest } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import crypto from "crypto";
import { getUserFromRequest } from "@/server/guard/utils/getUserFromRequest";
import { successResponse, errorResponse } from "@/server/utils/response";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_SIZE = 5 * 1024 * 1024;

export const POST = async (req: NextRequest) => {
    try {
        const user = await getUserFromRequest(req);
        if (!user) return errorResponse({ message: "Unauthorized", status: 401 });

        const formData = await req.formData();
        const file = formData.get("file");

        if (!file || !(file instanceof File)) {
            return errorResponse({ message: "No file provided", status: 400 });
        }

        if (!ALLOWED_TYPES.has(file.type)) {
            return errorResponse({ message: "Only JPEG, PNG, and WebP images are allowed", status: 400 });
        }

        if (file.size > MAX_SIZE) {
            return errorResponse({ message: "File size must be under 5MB", status: 400 });
        }

        const ext = file.type === "image/jpeg" ? "jpg" : file.type.split("/")[1];
        const filename = `${crypto.randomUUID()}.${ext}`;
        const uploadDir = path.join(process.cwd(), "public", "uploads", "listings");

        await mkdir(uploadDir, { recursive: true });

        const buffer = Buffer.from(await file.arrayBuffer());
        await writeFile(path.join(uploadDir, filename), buffer);

        return successResponse({ data: { url: `/uploads/listings/${filename}` } });
    } catch {
        return errorResponse({ message: "Upload failed", status: 500 });
    }
};
