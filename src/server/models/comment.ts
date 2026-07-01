import mongoose from "mongoose";

export interface IComment extends mongoose.Document {
    user?: mongoose.Types.ObjectId; // Optional - for logged-in users
    guestName?: string; // Optional - for guest comments
    poem: mongoose.Types.ObjectId;
    text: string;
    parrent?: mongoose.Types.ObjectId; // Parent comment for nested replies

    createdAt: Date;
    updatedAt: Date;
}

export const commentSchema = new mongoose.Schema<IComment>({
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: false },
    guestName: { type: String, required: false }, // Guest name (when no user account)
    poem: { type: mongoose.Schema.Types.ObjectId, ref: "Poem", required: true },
    text: { type: String, required: true },
    parrent: { type: mongoose.Schema.Types.ObjectId, ref: "Comment", required: false },
}, { timestamps: true, versionKey: false });

const CommentModel = mongoose.models.Comment || mongoose.model<IComment>("Comment", commentSchema);

export default CommentModel;