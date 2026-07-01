import { connectDB } from "@/server/utils/db";
import ListingModel from "@/server/models/listing";
import CommentModel from "@/server/models/comment";
import { successResponse, errorResponse } from "@/server/utils/response";
import { getUserFromRequest } from "@/server/guard/utils/getUserFromRequest";
import { NextRequest } from "next/server";
import { z } from "zod";

const createListingSchema = z.object({
    title: z.string().min(3).max(200),
    description: z.string().min(10).max(5000),
    type: z.enum(["job", "house"]),
    phoneNumber: z.string().min(7).max(20),
    location: z.string().min(2).max(300),
    price: z.number().optional(),
    images: z.array(z.string()).max(10).optional(),
});

export const GET = async (req: NextRequest) => {
    try {
        await connectDB();
        const page = parseInt(req.nextUrl.searchParams.get("page") || "1");
        const limit = parseInt(req.nextUrl.searchParams.get("limit") || "12");
        const type = req.nextUrl.searchParams.get("type");
        const location = req.nextUrl.searchParams.get("location");

        const filter: any = {};
        if (type && (type === "job" || type === "house")) filter.type = type;
        if (location) filter.location = { $regex: location, $options: "i" };

        const result = await (ListingModel as any).paginate(filter, {
            page,
            limit,
            sort: { createdAt: -1 },
            populate: { path: "user", select: "username" },
            lean: true,
        });

        const listingIds = result.docs.map((listing: any) => listing._id);
        const commentCounts = await CommentModel.aggregate([
            { $match: { poem: { $in: listingIds } } },
            { $group: { _id: "$poem", count: { $sum: 1 } } },
        ]);
        const commentCountByListingId = new Map(
            commentCounts.map((item) => [item._id.toString(), item.count])
        );
        const listings = result.docs.map((listing: any) => ({
            ...listing,
            commentsCount: commentCountByListingId.get(listing._id.toString()) || 0,
        }));

        return successResponse({
            data: listings,
            meta: {
                page: result.page,
                limit: result.limit,
                total: result.totalDocs,
                totalPage: result.totalPages,
            },
        });
    } catch (err) {
        return errorResponse({ message: "Server error", status: 500 });
    }
};

export const POST = async (req: NextRequest) => {
    try {
        await connectDB();
        const user = await getUserFromRequest(req);
        if (!user) return errorResponse({ message: "Unauthorized", status: 401 });

        const body = await req.json();
        const validation = createListingSchema.safeParse(body);
        if (!validation.success) return errorResponse({ message: "Validation error", status: 400 });

        const listing = await ListingModel.create({ ...validation.data, user: user._id, likes: [] });
        return successResponse({ data: listing, status: 201 });
    } catch (err) {
        return errorResponse({ message: "Server error", status: 500 });
    }
};
