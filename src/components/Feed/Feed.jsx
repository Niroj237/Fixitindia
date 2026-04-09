// Feed — real-time issue feed with filtering, critical banner, infinite scroll
import React, { useState, useEffect, useRef, useCallback } from "react";
import { Flame, AlertTriangle } from "lucide-react";
import FilterBar from "./FilterBar";
import IssueCard from "./IssueCard";
import { useIssues } from "../../hooks/useIssues";
import { useUpvote } from "../../hooks/useUpvote";

export default function Feed({ user, userLocation }) {
    const [filter, setFilter] = useState("all");
    const { issues, loading, hasMore, loadMore, refresh, refreshing } = useIssues(
        filter,
        user?.uid,
        userLocation
    );
    const { toggleUpvote } = useUpvote();
    const feedRef = useRef(null);

    const criticalCount = issues.filter((i) => i.severity === "Critical").length;

    const handleUpvote = useCallback(
        (issueId, upvotedBy) => {
            if (user?.uid) {
                toggleUpvote(issueId, user.uid, upvotedBy);
            }
        },
        [user, toggleUpvote]
    );

    // Infinite scroll
    const handleScroll = useCallback(() => {
        const el = feedRef.current;
        if (!el) return;
        if (el.scrollTop + el.clientHeight >= el.scrollHeight - 200) {
            loadMore();
        }
    }, [loadMore]);

    // Pull to refresh (touch)
    const touchStartY = useRef(0);
    const handleTouchStart = (e) => {
        touchStartY.current = e.touches[0].clientY;
    };
    const handleTouchEnd = (e) => {
        const diff = e.changedTouches[0].clientY - touchStartY.current;
        if (diff > 100 && feedRef.current?.scrollTop === 0) {
            refresh();
        }
    };

    return (
        <div
            ref={feedRef}
            onScroll={handleScroll}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="h-full overflow-y-auto pb-24"
        >
            {/* Header */}
            <div className="sticky top-0 z-30 bg-bg/95 backdrop-blur-xl border-b border-border">
                <div className="flex items-center justify-between px-4 pt-4 pb-2">
                    <div className="flex items-center gap-2">
                        <Flame size={24} className="text-primary" />
                        <h1 className="text-2xl font-heading text-primary tracking-widest">
                            FIXIT INDIA
                        </h1>
                    </div>
                    <span className="text-xs text-muted bg-card px-3 py-1 rounded-full border border-border">
                        Gurugram
                    </span>
                </div>

                {/* Critical Alert Banner */}
                {criticalCount > 0 && (
                    <div className="mx-4 mb-2 px-3 py-2 bg-critical/10 border border-critical/20 rounded-xl flex items-center gap-2 animate-pulse">
                        <AlertTriangle size={16} className="text-critical" />
                        <span className="text-xs font-semibold text-critical">
                            {criticalCount} Critical Issue{criticalCount > 1 ? "s" : ""} Need Immediate Attention
                        </span>
                    </div>
                )}

                <FilterBar active={filter} onChange={setFilter} />
            </div>

            {/* Refreshing Indicator */}
            {refreshing && (
                <div className="flex justify-center py-4">
                    <div className="w-5 h-5 border-2 border-primary/30 border-t-primary rounded-full animate-spin-slow" />
                </div>
            )}

            {/* Feed Content */}
            <div className="px-4 py-3 space-y-4">
                {loading && issues.length === 0 ? (
                    // Loading skeleton
                    Array.from({ length: 3 }).map((_, i) => (
                        <div
                            key={i}
                            className="bg-card border border-border rounded-2xl p-4 animate-pulse"
                        >
                            <div className="flex items-center gap-2 mb-3">
                                <div className="w-8 h-8 bg-surface rounded-full" />
                                <div className="flex-1">
                                    <div className="w-24 h-3 bg-surface rounded-full" />
                                    <div className="w-16 h-2 bg-surface rounded-full mt-1" />
                                </div>
                            </div>
                            <div className="w-full h-40 bg-surface rounded-xl mb-3" />
                            <div className="w-3/4 h-4 bg-surface rounded-full mb-2" />
                            <div className="w-1/2 h-3 bg-surface rounded-full" />
                        </div>
                    ))
                ) : issues.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-center">
                        <div className="w-20 h-20 bg-card rounded-3xl flex items-center justify-center mb-4">
                            <Flame size={40} className="text-muted" />
                        </div>
                        <h3 className="text-lg font-heading text-muted tracking-wide mb-1">
                            NO REPORTS YET
                        </h3>
                        <p className="text-sm text-muted">
                            Be the first to report a civic issue!
                        </p>
                    </div>
                ) : (
                    <>
                        {issues.map((issue, i) => (
                            <IssueCard
                                key={issue.id}
                                issue={issue}
                                userId={user?.uid}
                                onUpvote={handleUpvote}
                                index={i}
                            />
                        ))}
                        {hasMore && (
                            <div className="flex justify-center py-4">
                                <div className="w-5 h-5 border-2 border-primary/30 border-t-primary rounded-full animate-spin-slow" />
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
