import { connectDB } from "@/server/utils/db";
import ListingModel from "@/server/models/listing";
import { successResponse, errorResponse } from "@/server/utils/response";
import { getUserFromRequest } from "@/server/guard/utils/getUserFromRequest";
import { NextRequest } from "next/server";
import mongoose from "mongoose";

export const GET = async (req: NextRequest) => {
    try {
        await connectDB();
        const user = await getUserFromRequest(req);
        if (!user) return errorResponse({ message: "Unauthorized", status: 401 });

        const listings = await ListingModel.find({ user: new mongoose.Types.ObjectId(user._id) })
            .sort({ createdAt: -1 })
            .lean();

        return successResponse({ data: listings });
    } catch (err) {
        return errorResponse({ message: "Server error", status: 500 });
    }
};
