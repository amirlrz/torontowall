import mongoose, { Schema } from "mongoose";

export interface IMessage extends mongoose.Document {
    from: mongoose.Types.ObjectId;
    to: mongoose.Types.ObjectId;
    listing: mongoose.Types.ObjectId;
    text: string;
    read: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const messageSchema = new Schema<IMessage>(
    {
        from: { type: Schema.Types.ObjectId, ref: "User", required: true },
        to: { type: Schema.Types.ObjectId, ref: "User", required: true },
        listing: { type: Schema.Types.ObjectId, ref: "Listing", required: true },
        text: { type: String, required: true, trim: true },
        read: { type: Boolean, default: false },
    },
    { timestamps: true, versionKey: false }
);

messageSchema.index({ to: 1, read: 1 });
messageSchema.index({ listing: 1 });

const MessageModel =
    mongoose.models.Message ||
    mongoose.model<IMessage>("Message", messageSchema);

export default MessageModel;
