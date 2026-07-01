import mongoose, { Schema, model, models } from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";
import type { PaginateModel } from "mongoose";

export type ListingType = "job" | "house";

export interface IListing extends mongoose.Document {
    title: string;
    description: string;
    type: ListingType;
    phoneNumber: string;
    location: string;
    price?: number;
    images: string[];
    user: mongoose.Types.ObjectId;
    likes: mongoose.Types.ObjectId[];
    createdAt: Date;
    updatedAt: Date;
}

const listingSchema = new Schema<IListing>(
    {
        title: { type: String, required: true, trim: true },
        description: { type: String, required: true, trim: true },
        type: { type: String, enum: ["job", "house"], required: true },
        phoneNumber: { type: String, required: true, trim: true },
        location: { type: String, required: true, trim: true },
        price: { type: Number },
        images: { type: [String], default: [] },
        user: { type: Schema.Types.ObjectId, ref: "User", required: true },
        likes: [{ type: Schema.Types.ObjectId, ref: "User" }],
    },
    { timestamps: true, versionKey: false }
);

listingSchema.index({ createdAt: -1 });
listingSchema.index({ type: 1 });
listingSchema.plugin(mongoosePaginate);

const ListingModel =
    (mongoose.models.Listing as PaginateModel<IListing>) ||
    mongoose.model<IListing, PaginateModel<IListing>>("Listing", listingSchema);

export default ListingModel;
