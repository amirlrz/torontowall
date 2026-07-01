import { Suspense } from "react";
import SignInView from "@/features/auth/views/signIn";

export default function Page() {
    return (
        <Suspense fallback={null}>
            <SignInView />
        </Suspense>
    );
}