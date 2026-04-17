// Feed — Instagram-style issue feed with stories, filters, trending banners
import React, { useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Bell } from "lucide-react";
import FilterBar from "./FilterBar";
import StoriesRow from "./StoriesRow";
import IssueCard from "./IssueCard";
import TrendingBanner from "./TrendingBanner";
import { useIssues } from "../../hooks/useIssues";
import { useUpvote } from "../../hooks/useUpvote";

export default function Feed({ user, userLocation }) {
    const navigate = useNavigate();
    const [filter, setFilter] = useState("all");
    const { issues, loading, hasMore, loadMore, refresh, refreshing } = useIssues(
        filter,
        user?.uid,
        userLocation
    );
    const { toggleUpvote } = useUpvote();
    const feedRef = useRef(null);

    const criticalCount = issues.filter((i) => i.severity === "Critical").length;
    const trendingIssue = issues.reduce((max, i) => (!max || (i.upvotes || 0) > (max.upvotes || 0) ? i : max), null);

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

    // Pull to refresh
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
            className="h-full overflow-y-auto no-scrollbar"
            style={{ paddingBottom: 90 }}
        >
            {/* ===== STICKY HEADER ===== */}
            <div className="glass-strong" style={{
                position: "sticky",
                top: 0,
                zIndex: 30,
            }}>
                {/* Title bar */}
                <div style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "16px 20px 8px",
                }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div style={{
                            width: 36,
                            height: 36,
                            borderRadius: 10,
                            background: "linear-gradient(135deg, #FF4500, #FF8C00)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: 18,
                        }}>
                            ⚡
                        </div>
                        <h1 style={{
                            fontFamily: "'Bebas Neue', sans-serif",
                            fontSize: 24,
                            letterSpacing: "0.06em",
                            color: "#EEF0F8",
                        }}>
                            FIXIT INDIA
                        </h1>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        {/* City selector */}
                        <button style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 5,
                            padding: "6px 14px",
                            borderRadius: 20,
                            background: "rgba(19,23,32,0.8)",
                            border: "1px solid rgba(28,32,48,0.6)",
                            fontSize: 13,
                            fontWeight: 700,
                            color: "#EEF0F8",
                        }}>
                            <span style={{ fontSize: 12 }}>📍</span>
                            Gurugram
                            <span style={{ fontSize: 10, color: "#5A6178" }}>▼</span>
                        </button>

                        {/* Notification bell */}
                        <button style={{
                            width: 38,
                            height: 38,
                            borderRadius: 12,
                            background: "rgba(19,23,32,0.8)",
                            border: "1px solid rgba(28,32,48,0.6)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            position: "relative",
                        }}>
                            <Bell size={18} color="#8A8FA0" strokeWidth={1.5} />
                            {criticalCount > 0 && (
                                <span style={{
                                    position: "absolute",
                                    top: 5,
                                    right: 5,
                                    width: 8,
                                    height: 8,
                                    borderRadius: "50%",
                                    background: "#FF3B5C",
                                    border: "2px solid #07080F",
                                    animation: "pulseDot 1.4s ease-in-out infinite",
                                }} />
                            )}
                        </button>
                    </div>
                </div>

                {/* Critical alert banner */}
                {criticalCount > 0 && (
                    <div style={{
                        margin: "4px 20px 8px",
                        padding: "8px 14px",
                        borderRadius: 12,
                        background: "rgba(239,68,68,0.08)",
                        border: "1px solid rgba(239,68,68,0.15)",
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                    }}>
                        <span style={{
                            width: 8,
                            height: 8,
                            borderRadius: "50%",
                            background: "#EF4444",
                            animation: "pulseDot 1.4s ease-in-out infinite",
                            flexShrink: 0,
                        }} />
                        <span style={{
                            fontSize: 12,
                            fontWeight: 700,
                            color: "rgba(239,68,68,0.9)",
                            letterSpacing: "0.01em",
                        }}>
                            {criticalCount} CRITICAL issue{criticalCount > 1 ? "s" : ""} need urgent attention right now
                        </span>
                    </div>
                )}

                {/* Filter pills */}
                <FilterBar active={filter} onChange={setFilter} />
            </div>

            {/* ===== STORIES ROW ===== */}
            <StoriesRow onReport={() => navigate("/report")} />

            {/* ===== CONTENT ===== */}
            <div style={{ padding: "8px 16px" }} className="stagger-children">
                {/* Refreshing spinner */}
                {refreshing && (
                    <div style={{ display: "flex", justifyContent: "center", padding: 20 }}>
                        <div className="animate-spin-slow" style={{
                            width: 24,
                            height: 24,
                            border: "2px solid rgba(255,69,0,0.2)",
                            borderTop: "2px solid #FF4500",
                            borderRadius: "50%",
                        }} />
                    </div>
                )}

                {/* Loading skeleton */}
                {loading && issues.length === 0 ? (
                    Array.from({ length: 3 }).map((_, i) => (
                        <div
                            key={i}
                            style={{
                                background: "#131720",
                                borderRadius: 20,
                                overflow: "hidden",
                                marginBottom: 16,
                            }}
                        >
                            <div className="skeleton" style={{ width: "100%", aspectRatio: "4/3" }} />
                            <div style={{ padding: 20 }}>
                                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                                    <div className="skeleton" style={{ width: 32, height: 32, borderRadius: "50%" }} />
                                    <div>
                                        <div className="skeleton" style={{ width: 100, height: 12, borderRadius: 6, marginBottom: 6 }} />
                                        <div className="skeleton" style={{ width: 60, height: 10, borderRadius: 6 }} />
                                    </div>
                                </div>
                                <div className="skeleton" style={{ width: "90%", height: 14, borderRadius: 6, marginBottom: 8 }} />
                                <div className="skeleton" style={{ width: "60%", height: 14, borderRadius: 6 }} />
                            </div>
                        </div>
                    ))
                ) : issues.length === 0 ? (
                    /* Empty state */
                    <div style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        padding: "80px 20px",
                        textAlign: "center",
                    }}>
                        <div style={{
                            width: 72,
                            height: 72,
                            borderRadius: 20,
                            background: "#131720",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            marginBottom: 16,
                            fontSize: 36,
                        }}>
                            📋
                        </div>
                        <h3 style={{
                            fontFamily: "'Bebas Neue', sans-serif",
                            fontSize: 22,
                            color: "#EEF0F8",
                            letterSpacing: "0.04em",
                            marginBottom: 6,
                        }}>
                            NO REPORTS YET
                        </h3>
                        <p style={{ fontSize: 14, color: "#5A6178", maxWidth: 260 }}>
                            Be the first to report a civic issue in your area
                        </p>
                        <button
                            onClick={() => navigate("/report")}
                            className="gradient-primary"
                            style={{
                                marginTop: 24,
                                padding: "12px 28px",
                                borderRadius: 16,
                                fontSize: 14,
                                fontWeight: 800,
                                color: "white",
                                letterSpacing: "0.02em",
                            }}
                        >
                            Report Now
                        </button>
                    </div>
                ) : (
                    <>
                        {issues.map((issue, i) => (
                            <React.Fragment key={issue.id}>
                                <div style={{ marginBottom: 16 }}>
                                    <IssueCard
                                        issue={issue}
                                        userId={user?.uid}
                                        onUpvote={handleUpvote}
                                        index={i}
                                    />
                                </div>
                                {/* Trending banner after first card if there's a trending issue */}
                                {i === 0 && trendingIssue && trendingIssue.upvotes >= 50 && (
                                    <div style={{ marginBottom: 16 }}>
                                        <TrendingBanner issue={trendingIssue} />
                                    </div>
                                )}
                            </React.Fragment>
                        ))}
                        {hasMore && (
                            <div style={{ display: "flex", justifyContent: "center", padding: 20 }}>
                                <div className="animate-spin-slow" style={{
                                    width: 24,
                                    height: 24,
                                    border: "2px solid rgba(255,69,0,0.2)",
                                    borderTop: "2px solid #FF4500",
                                    borderRadius: "50%",
                                }} />
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
