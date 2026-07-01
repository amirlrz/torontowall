import { connectDB } from "@/server/utils/db";
import CommentModel from "@/server/models/comment";
import { successResponse, errorResponse } from "@/server/utils/response";
import { getUserFromRequest } from "@/server/guard/utils/getUserFromRequest";
import { NextRequest } from "next/server";
import mongoose from "mongoose";
import { z } from "zod";

const createSchema = z.object({
    listingId: z.string(),
    text: z.string().min(1).max(3000),
    guestName: z.string().min(1).max(100).optional(),
    parrent: z.string().optional(),
});

export const GET = async (req: NextRequest) => {
    try {
        await connectDB();
        const listingId = req.nextUrl.searchParams.get("listingId");
        if (!listingId || !mongoose.Types.ObjectId.isValid(listingId))
            return errorResponse({ message: "Valid listingId required", status: 400 });

        const parrentId = req.nextUrl.searchParams.get("parrent");
        const page = parseInt(req.nextUrl.searchParams.get("page") || "1");
        const limit = parseInt(req.nextUrl.searchParams.get("limit") || "20");

        const filter: any = { poem: new mongoose.Types.ObjectId(listingId) };
        if (parrentId) {
            filter.parrent = new mongoose.Types.ObjectId(parrentId);
        } else {
            filter.parrent = { $exists: false };
        }

        const comments = await CommentModel.find(filter)
            .populate({ path: "user", select: "username _id" })
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit)
            .lean();

        const total = await CommentModel.countDocuments(filter);
        return successResponse({
            data: comments,
            meta: { page, limit, total, totalPage: Math.ceil(total / limit) },
        });
    } catch (err) {
        return errorResponse({ message: "Server error", status: 500 });
    }
};

export const POST = async (req: NextRequest) => {
    try {
        await connectDB();
        const body = await req.json();
        const validation = createSchema.safeParse(body);
        if (!validation.success) return errorResponse({ message: "Validation error", status: 400 });

        const { listingId, text, guestName, parrent } = validation.data;
        const user = await getUserFromRequest(req);
        if (!user && !guestName) return errorResponse({ message: "Login or provide a name", status: 400 });

        const data: any = { poem: listingId, text };
        if (user) data.user = user._id;
        else data.guestName = guestName;
        if (parrent) data.parrent = parrent;

        const comment = await CommentModel.create(data);
        const populated = await CommentModel.findById(comment._id).populate({ path: "user", select: "username _id" });
        return successResponse({ data: populated, status: 201 });
    } catch (err) {
        return errorResponse({ message: "Server error", status: 500 });
    }
};
