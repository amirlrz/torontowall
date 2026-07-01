import { apiClient } from "@/api/core/apiClient";
import { CommentResponse, CreateCommentDTO, UpdateCommentDTO } from "@/shared/types/comment.type";
import { ApiResponse } from "@/shared/types/response.type";

export const commentApi = {
    // Get comments for a poem (with pagination)
    getComments: (poemId: string, parrentId?: string, page: number = 1, limit: number = 20) => {
        const params = new URLSearchParams({
            poemId,
            page: page.toString(),
            limit: limit.toString(),
        });
        if (parrentId) {
            params.append("parrent", parrentId);
        }
        return apiClient.get<ApiResponse<CommentResponse[]>>(`/comments?${params.toString()}`);
    },

    // Get a single comment
    getComment: (commentId: string) =>
        apiClient.get<ApiResponse<CommentResponse>>(`/comments/${commentId}`),

    // Create a comment
    createComment: (data: CreateCommentDTO) =>
        apiClient.post<ApiResponse<CommentResponse>>("/comments", data),

    // Update a comment
    updateComment: (commentId: string, data: UpdateCommentDTO) =>
        apiClient.put<ApiResponse<CommentResponse>>(`/comments/${commentId}`, data),

    // Delete a comment
    deleteComment: (commentId: string) =>
        apiClient.delete<ApiResponse<null>>(`/comments/${commentId}`),
};
