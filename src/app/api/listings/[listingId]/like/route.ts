import { connectDB } from "@/server/utils/db";
import ListingModel from "@/server/models/listing";
import { successResponse, errorResponse } from "@/server/utils/response";
import { getUserFromRequest } from "@/server/guard/utils/getUserFromRequest";
import { NextRequest } from "next/server";
import mongoose from "mongoose";

export const POST = async (req: NextRequest, ctx: { params: Promise<{ listingId: string }> }) => {
    try {
        await connectDB();
        const { listingId } = await ctx.params;
        const user = await getUserFromRequest(req);
        if (!user) return errorResponse({ message: "Login required", status: 401 });
        if (!mongoose.Types.ObjectId.isValid(listingId)) return errorResponse({ message: "Invalid ID", status: 400 });

        const listing = await ListingModel.findById(listingId);
        if (!listing) return errorResponse({ message: "Not found", status: 404 });

        const userId = new mongoose.Types.ObjectId(user._id);
        const liked = listing.likes.some(id => id.equals(userId));

        if (liked) {
            listing.likes = listing.likes.filter(id => !id.equals(userId));
        } else {
            listing.likes.push(userId);
        }
        await listing.save();

        return successResponse({ data: { liked: !liked, count: listing.likes.length } });
    } catch (err) {
        return errorResponse({ message: "Server error", status: 500 });
    }
};
