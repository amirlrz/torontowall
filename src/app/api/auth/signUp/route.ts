import { connectDB } from "@/server/utils/db";
import { generateToken, hashPassword } from "@/server/utils/authUtils";
import UserModel, { IUser } from "@/server/models/user";
import RoleModel, { IRole } from "@/server/models/role";
import { RoleName } from "@/enum/role";
import { Resource, Action } from "@/enum/permission";
import { errorResponse, successResponse } from "@/server/utils/response";
import { z } from "zod";

const signUpSchema = z.object({
    username: z.string().min(3, "Username must be at least 3 characters"),
    phoneNumber: z.string().min(7, "Phone number required"),
    password: z.string().min(6, "Password must be at least 6 characters"),
});

export const POST = async (req: Request) => {
    try {
        const body = await req.json();
        const validated = signUpSchema.parse(body);

        await connectDB();

        // Auto-create USER role if it doesn't exist (so seeding isn't required)
        let role: IRole | null = await RoleModel.findOne({ name: RoleName["USER"] });
        if (!role) {
            role = await RoleModel.create({
                name: RoleName.USER,
                isSystem: true,
                permissions: [
                    { resource: Resource.COMMENT, actions: [Action.CREATE, Action.READ, Action.UPDATE, Action.DELETE] },
                    { resource: Resource.USER, actions: [Action.READ, Action.UPDATE, Action.DELETE] },
                ],
            });
        }

        if (!role) {
            return errorResponse({ message: "Unable to assign user role", status: 500 });
        }

        // Check if username already taken
        const existing = await UserModel.findOne({ username: validated.username });
        if (existing) {
            return errorResponse({ message: "Username already taken", status: 409 });
        }

        const hashedPassword = await hashPassword(validated.password);
        const newUser: IUser = await UserModel.create({
            username: validated.username,
            phoneNumber: validated.phoneNumber,
            role: role._id.toString(),
            password: hashedPassword,
            isActive: true,
        });

        const token = generateToken({ sub: newUser._id.toString() });
        const response = successResponse({
            message: "Account created successfully",
            status: 201,
            data: {
                id: newUser._id.toString(),
                username: newUser.username,
                phoneNumber: newUser.phoneNumber,
            },
        });

        const maxAgeHours = Number(process.env.EXPIRESIN_HOURS ?? 24);
        response.cookies.set({
            name: "access_token",
            value: token,
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            path: "/",
            maxAge: 60 * 60 * maxAgeHours,
        });

        return response;
    } catch (err: any) {
        if (err.name === "ZodError") {
            return errorResponse({ message: err.errors[0]?.message || "Validation error", status: 400 });
        }
        if (err.code === 11000) {
            return errorResponse({ message: "Username or phone number already in use", status: 409 });
        }
        console.error("Signup error:", err);
        return errorResponse({ message: "Server error", status: 500 });
    }
};
