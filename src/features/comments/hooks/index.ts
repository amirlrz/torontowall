import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { commentApi } from "../api";
import { CommentResponse, CreateCommentDTO, UpdateCommentDTO } from "@/shared/types/comment.type";

const COMMENTS_QUERY_KEY = "comments";

export const useComments = (poemId: string, parrentId?: string, page: number = 1, limit: number = 20) => {
    return useQuery({
        queryKey: [COMMENTS_QUERY_KEY, poemId, parrentId, page, limit],
        queryFn: async () => {
            const res = await commentApi.getComments(poemId, parrentId, page, limit);
            return res.data;
        },
        enabled: !!poemId,
    });
};

export const useComment = (commentId: string) => {
    return useQuery({
        queryKey: [COMMENTS_QUERY_KEY, commentId],
        queryFn: async () => {
            const res = await commentApi.getComment(commentId);
            return res.data;
        },
        enabled: !!commentId,
    });
};

export const useCreateComment = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (data: CreateCommentDTO) => {
            const res = await commentApi.createComment(data);
            return res.data;
        },
        onSuccess: (_, variables) => {
            // Invalidate comments for the poem
            queryClient.invalidateQueries({
                queryKey: [COMMENTS_QUERY_KEY, variables.poem],
            });
        },
    });
};

export const useUpdateComment = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ commentId, data }: { commentId: string; data: UpdateCommentDTO }) => {
            const res = await commentApi.updateComment(commentId, data);
            return res.data;
        },
        onSuccess: () => {
            // Invalidate all comments queries
            queryClient.invalidateQueries({
                queryKey: [COMMENTS_QUERY_KEY],
            });
        },
    });
};

export const useDeleteComment = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (commentId: string) => {
            const res = await commentApi.deleteComment(commentId);
            return res;
        },
        onSuccess: () => {
            // Invalidate all comments queries
            queryClient.invalidateQueries({
                queryKey: [COMMENTS_QUERY_KEY],
            });
        },
    });
};
