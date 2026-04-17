// IssueCard — Instagram-style full-bleed photo card with gradient text overlay
// Double-tap = upvote with heart burst animation
import React, { useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { MapPin, Zap, MessageCircle, Share2 } from "lucide-react";
import Badge from "../shared/Badge";

function timeAgo(timestamp) {
    if (!timestamp) return "just now";
    const seconds = Math.floor(
        (Date.now() - (timestamp.toDate ? timestamp.toDate() : new Date(timestamp)).getTime()) / 1000
    );
    if (seconds < 60) return "just now";
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
    return `${Math.floor(seconds / 604800)}w ago`;
}

// Emoji map for issue types
const TYPE_EMOJI = {
    Pothole: "🕳️",
    "Water Logging": "🌊",
    "Garbage Dump": "🗑️",
    "Broken Streetlight": "💡",
    "Road Damage": "🚧",
    "Sewage Overflow": "🚰",
    "Illegal Construction": "🏗️",
    "Traffic Signal": "🚦",
    "Stray Animals": "🐕",
    "Noise Pollution": "📢",
};

export default function IssueCard({ issue, userId, onUpvote, index = 0 }) {
    const navigate = useNavigate();
    const [showHeart, setShowHeart] = useState(false);
    const [floatingPlus, setFloatingPlus] = useState(false);
    const lastTapRef = useRef(0);
    const hasUpvoted = issue.upvotedBy?.includes(userId);
    const isTrending = issue.upvotes >= 100;
    const isVerified = (issue.reporter?.reportsCount || 0) >= 5;

    const handleDoubleTap = useCallback(() => {
        const now = Date.now();
        if (now - lastTapRef.current < 300) {
            // Double tap detected
            if (!hasUpvoted) {
                onUpvote?.(issue.id, issue.upvotedBy);
            }
            setShowHeart(true);
            setFloatingPlus(true);
            setTimeout(() => setShowHeart(false), 900);
            setTimeout(() => setFloatingPlus(false), 900);
            lastTapRef.current = 0;
        } else {
            lastTapRef.current = now;
            // Single tap delay — navigate
            setTimeout(() => {
                if (lastTapRef.current !== 0) {
                    navigate(`/issue/${issue.id}`);
                    lastTapRef.current = 0;
                }
            }, 300);
        }
    }, [hasUpvoted, issue.id, issue.upvotedBy, onUpvote, navigate]);

    const handleUpvoteClick = (e) => {
        e.stopPropagation();
        onUpvote?.(issue.id, issue.upvotedBy);
        if (!hasUpvoted) {
            setFloatingPlus(true);
            setTimeout(() => setFloatingPlus(false), 900);
        }
    };

    const issueEmoji = issue.emoji || TYPE_EMOJI[issue.type] || "📋";
    const initials = (issue.reporter?.name || "A").split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);

    return (
        <div
            className="issue-card card-enter"
            style={{ animationDelay: `${index * 60}ms` }}
        >
            {/* PHOTO SECTION with gradient overlay */}
            <div
                style={{ position: "relative", cursor: "pointer" }}
                onClick={handleDoubleTap}
            >
                {/* Top overlay badges */}
                <div style={{
                    position: "absolute",
                    top: 14,
                    left: 14,
                    right: 14,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    zIndex: 10,
                }}>
                    <Badge type="severity" value={issue.severity} pulse={issue.severity === "Critical"} />
                    <Badge type="sector" value={issue.location?.sector || "Gurugram"} />
                </div>

                {/* Photo or emoji placeholder */}
                {issue.photoURL ? (
                    <img
                        src={issue.photoURL}
                        alt={issue.type}
                        className="issue-card-photo"
                        loading="lazy"
                        draggable={false}
                    />
                ) : (
                    <div style={{
                        width: "100%",
                        aspectRatio: "4/3",
                        background: "linear-gradient(180deg, #1A1F2E 0%, #0E1119 100%)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                    }}>
                        <span style={{ fontSize: 72, filter: "drop-shadow(0 4px 12px rgba(0,0,0,0.5))" }}>
                            {issueEmoji}
                        </span>
                    </div>
                )}

                {/* Gradient text overlay ON the photo */}
                <div className="gradient-card-overlay" style={{
                    position: "absolute",
                    bottom: 0,
                    left: 0,
                    right: 0,
                    padding: "40px 20px 18px",
                }}>
                    <h3 style={{
                        fontFamily: "'Bebas Neue', sans-serif",
                        fontSize: 28,
                        letterSpacing: "0.06em",
                        color: "white",
                        lineHeight: 1,
                        marginBottom: 6,
                        textTransform: "uppercase",
                    }}>
                        {issue.type || "Unknown Issue"}
                    </h3>
                    <div style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                        marginBottom: 4,
                    }}>
                        <MapPin size={12} color="#FF4500" strokeWidth={2} />
                        <span style={{ fontSize: 13, color: "rgba(238,240,248,0.8)", fontWeight: 600 }}>
                            {issue.location?.fullAddress || `${issue.location?.sector || "Gurugram"}`}
                        </span>
                    </div>
                    <div style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 5,
                    }}>
                        <Zap size={11} color="#FF8C00" strokeWidth={2} />
                        <span style={{ fontSize: 12, color: "#FF8C00", fontWeight: 700 }}>
                            {issue.authority?.body || "MCG"}
                        </span>
                        {issue.authority?.contractor && (
                            <>
                                <span style={{ color: "rgba(255,255,255,0.3)", fontSize: 10 }}>·</span>
                                <span style={{ fontSize: 12, color: "rgba(238,240,248,0.5)", fontWeight: 500 }}>
                                    {issue.authority.contractor}
                                </span>
                            </>
                        )}
                    </div>
                </div>

                {/* Double tap heart */}
                {showHeart && (
                    <div className="double-tap-heart">❤️</div>
                )}

                {/* Trending badge */}
                {isTrending && (
                    <div style={{
                        position: "absolute",
                        top: 14,
                        left: "50%",
                        transform: "translateX(-50%)",
                        zIndex: 10,
                    }}>
                        <Badge type="trending" />
                    </div>
                )}
            </div>

            {/* BELOW PHOTO — reporter info + description + actions */}
            <div style={{ padding: "14px 20px 18px" }}>
                {/* Reporter row */}
                <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    marginBottom: 10,
                }}>
                    {issue.reporter?.photoURL ? (
                        <img
                            src={issue.reporter.photoURL}
                            alt={issue.reporter.name}
                            style={{
                                width: 32,
                                height: 32,
                                borderRadius: "50%",
                                objectFit: "cover",
                            }}
                        />
                    ) : (
                        <div style={{
                            width: 32,
                            height: 32,
                            borderRadius: "50%",
                            background: "linear-gradient(135deg, #FF4500, #FF8C00)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: 13,
                            fontWeight: 800,
                            color: "white",
                        }}>
                            {initials}
                        </div>
                    )}
                    <div style={{ flex: 1 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                            <span style={{ fontSize: 14, fontWeight: 700, color: "#EEF0F8" }}>
                                {issue.reporter?.name || "Anonymous"}
                            </span>
                            {isVerified && (
                                <span style={{
                                    width: 16,
                                    height: 16,
                                    borderRadius: 4,
                                    background: "#00D4FF",
                                    display: "inline-flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    fontSize: 9,
                                    fontWeight: 900,
                                    color: "#07080F",
                                }}>✓</span>
                            )}
                        </div>
                        <span style={{ fontSize: 12, color: "#5A6178" }}>
                            · {timeAgo(issue.createdAt)}
                        </span>
                    </div>
                </div>

                {/* Description — 2 lines */}
                {issue.description && (
                    <p className="line-clamp-2" style={{
                        fontSize: 14,
                        color: "rgba(238,240,248,0.75)",
                        lineHeight: 1.55,
                        marginBottom: 14,
                    }}>
                        {issue.description}
                    </p>
                )}

                {/* Action row */}
                <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 4,
                }}>
                    {/* Upvote */}
                    <button
                        onClick={handleUpvoteClick}
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 6,
                            padding: "6px 12px",
                            borderRadius: 20,
                            fontSize: 14,
                            fontWeight: 700,
                            color: hasUpvoted ? "#FF3B5C" : "#8A8FA0",
                            background: hasUpvoted ? "rgba(255,59,92,0.12)" : "transparent",
                            transition: "all 0.25s ease",
                            position: "relative",
                        }}
                    >
                        <span style={{
                            fontSize: 16,
                            transition: "transform 0.3s cubic-bezier(0.34,1.56,0.64,1)",
                            transform: hasUpvoted ? "scale(1.15)" : "scale(1)",
                        }}>
                            {hasUpvoted ? "❤️" : "🤍"}
                        </span>
                        <span>{issue.upvotes || 0}</span>
                        {/* Floating +1 */}
                        {floatingPlus && (
                            <span style={{
                                position: "absolute",
                                top: -8,
                                left: 20,
                                fontSize: 13,
                                fontWeight: 800,
                                color: "#FF3B5C",
                                animation: "floatingPlus 0.8s ease-out forwards",
                                pointerEvents: "none",
                            }}>
                                +1
                            </span>
                        )}
                    </button>

                    {/* Comments */}
                    <button style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                        padding: "6px 12px",
                        borderRadius: 20,
                        fontSize: 14,
                        fontWeight: 700,
                        color: "#8A8FA0",
                    }}>
                        <span style={{ fontSize: 16 }}>💬</span>
                        <span>{issue.comments || 0}</span>
                    </button>

                    {/* Share */}
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            navigator.share?.({
                                title: `${issue.type} - FixIt India`,
                                text: issue.description,
                                url: window.location.origin + `/issue/${issue.id}`,
                            });
                        }}
                        style={{
                            display: "flex",
                            alignItems: "center",
                            padding: "6px 10px",
                            borderRadius: 20,
                            fontSize: 16,
                            color: "#8A8FA0",
                        }}
                    >
                        🔗
                    </button>

                    {/* Status pill — right aligned */}
                    <div style={{ marginLeft: "auto" }}>
                        <Badge type="status" value={issue.status} />
                    </div>
                </div>
            </div>
        </div>
    );
}
