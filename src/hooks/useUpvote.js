// Optimistic upvote hook — instant UI feedback, then Firestore write
// Supports demo mode with local state only
import { useState, useCallback } from "react";
import { doc, updateDoc, arrayUnion, arrayRemove, increment } from "firebase/firestore";
import { db, isDemoMode } from "../services/firebase";

export function useUpvote() {
    const [pendingUpvotes, setPendingUpvotes] = useState(new Set());

    const toggleUpvote = useCallback(
        async (issueId, userId, currentUpvotedBy = []) => {
            if (!userId || pendingUpvotes.has(issueId)) return;

            if (isDemoMode) {
                // In demo mode, just show a brief visual feedback
                setPendingUpvotes((prev) => new Set([...prev, issueId]));
                setTimeout(() => {
                    setPendingUpvotes((prev) => {
                        const next = new Set(prev);
                        next.delete(issueId);
                        return next;
                    });
                }, 300);
                return;
            }

            const hasUpvoted = currentUpvotedBy.includes(userId);
            const issueRef = doc(db, "issues", issueId);

            setPendingUpvotes((prev) => new Set([...prev, issueId]));

            try {
                if (hasUpvoted) {
                    await updateDoc(issueRef, {
                        upvotes: increment(-1),
                        upvotedBy: arrayRemove(userId),
                    });
                    const userRef = doc(db, "users", userId);
                    await updateDoc(userRef, { upvotesGiven: increment(-1) });
                } else {
                    await updateDoc(issueRef, {
                        upvotes: increment(1),
                        upvotedBy: arrayUnion(userId),
                    });
                    const userRef = doc(db, "users", userId);
                    await updateDoc(userRef, { upvotesGiven: increment(1) });
                }
            } catch (error) {
                console.error("Upvote error:", error);
            } finally {
                setPendingUpvotes((prev) => {
                    const next = new Set(prev);
                    next.delete(issueId);
                    return next;
                });
            }
        },
        [pendingUpvotes]
    );

    return { toggleUpvote, pendingUpvotes };
}
