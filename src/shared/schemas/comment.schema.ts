import { z } from "zod";
import { objectIdSchema } from "./common/object-id.schema";

// When creating a comment via API - either user (logged-in) OR guestName (guest)
export const createCommentSchema = z.object({
    poem: objectIdSchema,
    parrent: objectIdSchema.optional(), // Keep typo to match model
    text: z.string().min(1, "متن کامنت الزامی است").max(5000, "متن نمی‌تواند بیشتر از 5000 کاراکتر باشد"),
    guestName: z.string().min(1, "نام مهمان الزامی است").max(100, "نام نمی‌تواند بیشتر از 100 کاراکتر باشد").optional(),
}).refine(
    (data) => data.guestName !== undefined, // Only guests need to provide guestName; logged-in users are identified by token
    {
        message: "برای کامنت بدون حساب باید نام خود را وارد کنید",
        path: ["guestName"],
    }
);

export const updateCommentSchema = z.object({
    text: z.string().min(1, "متن کامنت الزامی است").max(5000, "متن نمی‌تواند بیشتر از 5000 کاراکتر باشد"),
});

