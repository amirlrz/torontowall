import { connectDB } from "@/server/utils/db";
import { generateToken, verifyPassword } from "@/server/utils/authUtils";
import UserModel, { IUser } from "@/server/models/user";
import { errorResponse, successResponse } from "@/server/utils/response";
import { z } from "zod";

const signInSchema = z.object({
    identifier: z.string().min(1, "Username or phone required"),
    password: z.string().min(1, "Password required"),
});

export const POST = async (req: Request) => {
    try {
        const body = await req.json();
        const { identifier, password } = signInSchema.parse(body);

        await connectDB();

        // Find by username OR phoneNumber
        const user: IUser | null = await UserModel.findOne({
            $or: [{ username: identifier }, { phoneNumber: identifier }],
        }).select("+password");

        if (!user) {
            return errorResponse({ message: "Invalid username or password", status: 401 });
        }

        const isValid = await verifyPassword(password, user.password);
        if (!isValid) {
            return errorResponse({ message: "Invalid username or password", status: 401 });
        }

        const token = generateToken({ sub: user._id.toString() });
        const response = successResponse({
            message: "Signed in successfully",
            data: {
                id: user._id.toString(),
                username: user.username,
                phoneNumber: user.phoneNumber,
            },
        });

        response.cookies.set("access_token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            path: "/",
            maxAge: 60 * 60 * Number(process.env.EXPIRESIN_HOURS ?? 24),
        });

        return response;
    } catch (err: any) {
        if (err.name === "ZodError") {
            return errorResponse({ message: err.errors[0]?.message || "Validation error", status: 400 });
        }
        console.error("Signin error:", err);
        return errorResponse({ message: "Server error", status: 500 });
    }
};
