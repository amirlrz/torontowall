import { IComment } from "@/server/models/comment";
import { CommentResponse } from "@/shared/types/comment.type";
import { mapId } from "../utils/mapper";

export const toCommentResponse = (doc: IComment): CommentResponse => {
    const user = doc.user;
    const isPopulatedUser = (
        user: unknown
    ): user is { _id: string; username?: string } => {
        return typeof user === "object" && user !== null && "_id" in user;
    };
    return {
        _id: mapId(doc._id),
    
        user: doc.user ? mapId(doc.user) : undefined,
    
        userName: isPopulatedUser(user)
            ? user.username
            : undefined,
    
        guestName: doc.guestName,
    
        poem: mapId(doc.poem),
    
        text: doc.text,
    
        parrent: doc.parrent ? mapId(doc.parrent) : undefined,
    
        createdAt: doc.createdAt,
        updatedAt: doc.updatedAt,
    };
};
