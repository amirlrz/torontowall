import { connectDB } from "@/server/utils/db";
import MessageModel from "@/server/models/message";
import ListingModel from "@/server/models/listing";
import { successResponse, errorResponse } from "@/server/utils/response";
import { getUserFromRequest } from "@/server/guard/utils/getUserFromRequest";
import { NextRequest } from "next/server";
import mongoose from "mongoose";
import { z } from "zod";

const sendSchema = z.object({
    listingId: z.string(),
    text: z.string().min(1).max(2000),
});

// GET /api/messages?type=inbox|sent
export const GET = async (req: NextRequest) => {
    try {
        await connectDB();
        const user = await getUserFromRequest(req);
        if (!user) return errorResponse({ message: "Unauthorized", status: 401 });

        const type = req.nextUrl.searchParams.get("type") || "inbox";
        const filter = type === "sent"
            ? { from: new mongoose.Types.ObjectId(user._id) }
            : { to: new mongoose.Types.ObjectId(user._id) };

        const messages = await MessageModel.find(filter)
            .populate("from", "username")
            .populate("to", "username")
            .populate("listing", "title type")
            .sort({ createdAt: -1 })
            .lean();

        return successResponse({ data: messages });
    } catch (err) {
        return errorResponse({ message: "Server error", status: 500 });
    }
};

// POST /api/messages - send a message to listing owner
export const POST = async (req: NextRequest) => {
    try {
        await connectDB();
        const user = await getUserFromRequest(req);
        if (!user) return errorResponse({ message: "Login required to send messages", status: 401 });

        const body = await req.json();
        const validation = sendSchema.safeParse(body);
        if (!validation.success) return errorResponse({ message: "Invalid data", status: 400 });

        const { listingId, text } = validation.data;
        const listing = await ListingModel.findById(listingId);
        if (!listing) return errorResponse({ message: "Listing not found", status: 404 });

        if (listing.user.toString() === user._id) {
            return errorResponse({ message: "Cannot message yourself", status: 400 });
        }

        const message = await MessageModel.create({
            from: user._id,
            to: listing.user,
            listing: listingId,
            text,
        });

        return successResponse({ data: message, status: 201 });
    } catch (err) {
        return errorResponse({ message: "Server error", status: 500 });
    }
};
