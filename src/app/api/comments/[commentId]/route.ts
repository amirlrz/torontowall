import { connectDB } from "@/server/utils/db";
import CommentModel from "@/server/models/comment";
import { updateCommentSchema } from "@/shared/schemas/comment.schema";
import { successResponse, errorResponse } from "@/server/utils/response";
import { toCommentResponse } from "@/server/mapper/comment.mapper";
import { getUserFromRequest } from "@/server/guard/utils/getUserFromRequest";
import { ERRORSMESSAGES, SUCCESSMESSAGES } from "@/server/messages";
import { NextRequest } from "next/server";
import mongoose from "mongoose";
import { RoleName } from "@/enum/role";

type Params = Promise<{ commentId: string }>;

// GET /api/comments/[commentId] - Get a single comment
export const GET = async (req: NextRequest, { params }: { params: Params }) => {
    try {
        await connectDB();

        const { commentId } = await params;

        if (!mongoose.Types.ObjectId.isValid(commentId)) {
            return errorResponse({
                message: "Invalid comment ID",
                status: 400,
            });
        }

        const comment = await CommentModel.findById(commentId).populate({
            path: "user",
            select: "username _id",
        });

        if (!comment) {
            return errorResponse({
                message: "Comment not found",
                status: 404,
            });
        }

        const data = toCommentResponse(comment);

        return successResponse({
            message:  "Comment fetched successfully",
            data,
        });
    } catch (err) {
        console.error("Error fetching comment:", err);
        return errorResponse({
            message: ERRORSMESSAGES.INTERNAL_SERVER_ERROR,
            status: 500,
        });
    }
};

// PUT /api/comments/[commentId] - Update a comment
export const PUT = async (req: NextRequest, { params }: { params: Params }) => {
    try {
        await connectDB();

        const { commentId } = await params;
        const user = await getUserFromRequest(req);

        if (!user) {
            return errorResponse({
                message: ERRORSMESSAGES.UNAUTHORIZED,
                status: 401,
            });
        }

        if (!mongoose.Types.ObjectId.isValid(commentId)) {
            return errorResponse({
                message: "Invalid comment ID",
                status: 400,
            });
        }

        const body = await req.json();

        // Validate input
        const validation = updateCommentSchema.safeParse(body);
        if (!validation.success) {
            return errorResponse({
                message: "Validation error",
                errors: validation.error.issues,
                status: 400,
            });
        }

        const { text } = validation.data;

        // Get the comment
        const comment = await CommentModel.findById(commentId);

        if (!comment) {
            return errorResponse({
                message: "Comment not found",
                status: 404,
            });
        }

        // Check permissions: user can only edit their own, admins can edit any
        const isOwner = comment.user?.toString() === user._id;
        const isAdmin = user.role?.name === RoleName.ADMIN;

        if (!isOwner && !isAdmin) {
            return errorResponse({
                message: ERRORSMESSAGES.FORBIDDEN || "You don't have permission to edit this comment",
                status: 403,
            });
        }

        // Update the comment
        comment.text = text;
        await comment.save();

        // Populate user for response
        const populatedComment = await CommentModel.findById(commentId).populate({
            path: "user",
            select: "username _id",
        });

        const data = toCommentResponse(populatedComment!);

        return successResponse({
            message: "Comment updated successfully",
            data,
        });
    } catch (err) {
        console.error("Error updating comment:", err);
        return errorResponse({
            message: ERRORSMESSAGES.INTERNAL_SERVER_ERROR,
            status: 500,
        });
    }
};

// DELETE /api/comments/[commentId] - Delete a comment
export const DELETE = async (req: NextRequest, { params }: { params: Params }) => {
    try {
        await connectDB();

        const { commentId } = await params;
        const user = await getUserFromRequest(req);

        if (!user) {
            return errorResponse({
                message: ERRORSMESSAGES.UNAUTHORIZED,
                status: 401,
            });
        }

        if (!mongoose.Types.ObjectId.isValid(commentId)) {
            return errorResponse({
                message: "Invalid comment ID",
                status: 400,
            });
        }

        // Get the comment
        const comment = await CommentModel.findById(commentId);

        if (!comment) {
            return errorResponse({
                message:"Comment not found",
                status: 404,
            });
        }

        // Check permissions: user can only delete their own, admins can delete any
        const isOwner = comment.user?.toString() === user._id;
        const isAdmin = user.role?.name === RoleName.ADMIN;

        if (!isOwner && !isAdmin) {
            return errorResponse({
                message: ERRORSMESSAGES.FORBIDDEN || "You don't have permission to delete this comment",
                status: 403,
            });
        }

        // Delete the comment
        await CommentModel.findByIdAndDelete(commentId);

        // Also delete any replies to this comment
        await CommentModel.deleteMany({ parrent: commentId });

        return successResponse({
            message: "Comment deleted successfully",
            data: null,
        });
    } catch (err) {
        console.error("Error deleting comment:", err);
        return errorResponse({
            message: ERRORSMESSAGES.INTERNAL_SERVER_ERROR,
            status: 500,
        });
    }
};
