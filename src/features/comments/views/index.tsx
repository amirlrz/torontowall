"use client";

import React, { useState } from "react";
import {
    useComments,
    useCreateComment,
    useUpdateComment,
    useDeleteComment,
} from "../hooks";
import { CommentResponse, CreateCommentDTO } from "@/shared/types/comment.type";
import { useAuth } from "@/features/auth/hooks";

/* ---------------- TYPES FIX ---------------- */

type AuthUser = {
    _id: string;
    role?: {
        name: "ADMIN" | "USER" | string;
    };
} | null;

type CommentsQuery =
    | CommentResponse[]
    | {
          data: CommentResponse[];
      }
    | null
    | undefined;

/* ---------------- COMPONENT ---------------- */

interface CommentsSectionProps {
    poemId: string;
}

/* ---------------- HELPERS ---------------- */

const formatPersianDate = (date: Date) =>
    new Date(date).toLocaleDateString("fa-IR", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });

const getAuthorInitial = (author?: string) =>
    author ? author.charAt(0).toUpperCase() : "م";

/* ---------------- AVATAR ---------------- */

const Avatar: React.FC<{ name: string; size?: "sm" | "md" | "lg" }> = ({
    name,
    size = "md",
}) => {
    const sizeMap = {
        sm: "w-7 h-7 text-xs",
        md: "w-10 h-10 text-sm",
        lg: "w-12 h-12 text-lg",
    };

    return (
        <div className={`${sizeMap[size]} rounded-full bg-linear-to-br from-primary to-secondary text-primary-foreground flex items-center justify-center font-semibold shadow-md`}>
            {getAuthorInitial(name)}
        </div>
    );
};

/* ---------------- COMMENT CARD ---------------- */

const CommentCard: React.FC<{
    comment: CommentResponse;
    isReply?: boolean;
    onReplyClick?: () => void;
    onEditClick?: () => void;
    onDeleteClick?: () => void;
    canManage?: boolean;
}> = ({
    comment,
    isReply = false,
    onReplyClick,
    onEditClick,
    onDeleteClick,
    canManage,
}) => {
    const authorName = comment.userName || comment.guestName || "مهمان";
    const isGuest = !comment.user;

    return (
        <div className={`group ${isReply ? "mr-8 md:mr-12" : ""}`}>
            <div className="bg-white border border-border/40 rounded-lg shadow-sm">
                <div className="p-4 flex justify-between">
                    <div className="flex gap-3">
                        <Avatar name={authorName} />
                        <div>
                            <h4 className="font-semibold text-sm">{authorName}</h4>
                            <p className="text-xs text-muted-foreground">
                                {formatPersianDate(new Date(comment.createdAt))}
                            </p>
                            {isGuest && (
                                <span className="text-xs bg-muted px-2 py-1 rounded">
                                    مهمان
                                </span>
                            )}
                        </div>
                    </div>

                    {canManage && (
                        <div className="flex gap-2">
                            <button onClick={onEditClick}>✏️</button>
                            <button onClick={onDeleteClick}>🗑️</button>
                        </div>
                    )}
                </div>

                <div className="px-4 pb-4 text-sm">{comment.text}</div>

                {!isReply && (
                    <div className="px-4 pb-3">
                        <button onClick={onReplyClick}>پاسخ</button>
                    </div>
                )}
            </div>
        </div>
    );
};

/* ---------------- MAIN ---------------- */

export const CommentsSection: React.FC<CommentsSectionProps> = ({
    poemId,
}) => {
    /* FIX AUTH TYPE INLINE */
    const { data: authResponse } = useAuth() as {
        data?: { data: AuthUser };
    };

    const authUser = authResponse?.data ?? null;

    /* FIX COMMENTS TYPE INLINE */
    const { data: commentsResponse, isLoading } = useComments(poemId) as {
        data?: CommentsQuery;
        isLoading: boolean;
    };

    const rawComments = commentsResponse;

    const comments: CommentResponse[] = Array.isArray(rawComments)
        ? rawComments.filter((c) => !c.parrent)
        : rawComments?.data?.filter((c) => !c.parrent) ?? [];

    const createComment = useCreateComment();
    const updateComment = useUpdateComment();
    const deleteComment = useDeleteComment();

    const [replyingTo, setReplyingTo] = useState<string | null>(null);

    const canManageComment = (comment: CommentResponse) => {
        if (authUser && comment.user === authUser._id) return true;
        if (authUser && authUser.role?.name === "ADMIN") return true;
        return false;
    };

    const handleCreateComment = async (text: string, guestName?: string) => {
        const data: CreateCommentDTO = {
            poem: poemId,
            text,
            ...(replyingTo && { parrent: replyingTo }),
            ...(!authUser && guestName && { guestName }),
        };

        await createComment.mutateAsync(data);
        setReplyingTo(null);
    };

    if (isLoading) return <div>loading...</div>;

    return (
        <div>
            <h2>نظرات</h2>

            {comments.map((comment) => (
                <div key={comment._id}>
                    <CommentCard
                        comment={comment}
                        canManage={canManageComment(comment)}
                        onReplyClick={() => setReplyingTo(comment._id)}
                    />
                </div>
            ))}
        </div>
    );
};