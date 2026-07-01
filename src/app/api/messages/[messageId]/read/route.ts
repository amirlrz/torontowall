import { connectDB } from "@/server/utils/db";
import MessageModel from "@/server/models/message";
import { successResponse, errorResponse } from "@/server/utils/response";
import { getUserFromRequest } from "@/server/guard/utils/getUserFromRequest";
import { NextRequest } from "next/server";

export const PATCH = async (req: NextRequest, ctx: { params: Promise<{ messageId: string }> }) => {
    try {
        await connectDB();
        const { messageId } = await ctx.params;
        const user = await getUserFromRequest(req);
        if (!user) return errorResponse({ message: "Unauthorized", status: 401 });

        const msg = await MessageModel.findById(messageId);
        if (!msg) return errorResponse({ message: "Not found", status: 404 });
        if (msg.to.toString() !== user._id) return errorResponse({ message: "Forbidden", status: 403 });

        msg.read = true;
        await msg.save();
        return successResponse({ data: msg });
    } catch (err) {
        return errorResponse({ message: "Server error", status: 500 });
    }
};
