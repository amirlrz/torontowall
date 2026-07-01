import { connectDB } from "@/server/utils/db";
import ListingModel from "@/server/models/listing";
import { successResponse, errorResponse } from "@/server/utils/response";
import { getUserFromRequest } from "@/server/guard/utils/getUserFromRequest";
import { NextRequest } from "next/server";
import mongoose from "mongoose";

export const GET = async (req: NextRequest, ctx: { params: Promise<{ listingId: string }> }) => {
    try {
        await connectDB();
        const { listingId } = await ctx.params;
        if (!mongoose.Types.ObjectId.isValid(listingId)) return errorResponse({ message: "Invalid ID", status: 400 });
        const listing = await ListingModel.findById(listingId).populate("user", "username");
        if (!listing) return errorResponse({ message: "Not found", status: 404 });
        return successResponse({ data: listing });
    } catch (err) {
        return errorResponse({ message: "Server error", status: 500 });
    }
};

export const PUT = async (req: NextRequest, ctx: { params: Promise<{ listingId: string }> }) => {
    try {
        await connectDB();
        const { listingId } = await ctx.params;
        if (!mongoose.Types.ObjectId.isValid(listingId)) return errorResponse({ message: "Invalid ID", status: 400 });
        const user = await getUserFromRequest(req);
        if (!user) return errorResponse({ message: "Unauthorized", status: 401 });
        const listing = await ListingModel.findById(listingId);
        if (!listing) return errorResponse({ message: "Not found", status: 404 });
        if (listing.user.toString() !== user._id) return errorResponse({ message: "Forbidden", status: 403 });

        const body = await req.json();
        const { title, description, type, phoneNumber, location, price, images } = body;
        if (title !== undefined) listing.title = title;
        if (description !== undefined) listing.description = description;
        if (type !== undefined) listing.type = type;
        if (phoneNumber !== undefined) listing.phoneNumber = phoneNumber;
        if (location !== undefined) listing.location = location;
        if (price !== undefined) listing.price = price;
        if (images !== undefined) listing.images = images;

        await listing.save();
        return successResponse({ data: listing });
    } catch (err) {
        return errorResponse({ message: "Server error", status: 500 });
    }
};

export const DELETE = async (req: NextRequest, ctx: { params: Promise<{ listingId: string }> }) => {
    try {
        await connectDB();
        const { listingId } = await ctx.params;
        const user = await getUserFromRequest(req);
        if (!user) return errorResponse({ message: "Unauthorized", status: 401 });
        const listing = await ListingModel.findById(listingId);
        if (!listing) return errorResponse({ message: "Not found", status: 404 });
        if (listing.user.toString() !== user._id) return errorResponse({ message: "Forbidden", status: 403 });
        await listing.deleteOne();
        return successResponse({ message: "Deleted" });
    } catch (err) {
        return errorResponse({ message: "Server error", status: 500 });
    }
};
