import { useQuery } from "@tanstack/react-query";
import { authService } from "@/features/auth/services";
import { authKeys } from "./keys";

export const useAuth = () => {
    return useQuery({
        queryKey: authKeys.me(),
        queryFn: () => authService.getUserInfo(),
        retry: false,
    });
};
