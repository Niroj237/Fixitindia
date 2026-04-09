// IssueCard — feed card for a single civic issue report
import React from "react";
import { useNavigate } from "react-router-dom";
import { MapPin, ChevronUp, Clock, Building2, Shield } from "lucide-react";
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

export default function IssueCard({ issue, userId, onUpvote, index = 0 }) {
    const navigate = useNavigate();
    const hasUpvoted = issue.upvotedBy?.includes(userId);
    const isTrending = issue.upvotes >= 100;
    const isVerified = (issue.reporter?.reportsCount || 0) >= 5;

    return (
        <div
            className="bg-card border border-border rounded-2xl overflow-hidden card-enter cursor-pointer hover:border-primary/20 transition-all duration-300"
            style={{ animationDelay: `${index * 0.08}s` }}
            onClick={() => navigate(`/issue/${issue.id}`)}
        >
            {/* Severity Strip */}
            <div
                className={`h-1 w-full ${issue.severity === "Critical"
                        ? "bg-critical"
                        : issue.severity === "High"
                            ? "bg-high"
                            : issue.severity === "Medium"
                                ? "bg-medium"
                                : "bg-low"
                    }`}
            />

            <div className="p-4">
                {/* Reporter Info */}
                <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                        <img
                            src={issue.reporter?.photoURL || "https://ui-avatars.com/api/?name=User&background=1C2030&color=EEF0F8"}
                            alt={issue.reporter?.name}
                            className="w-8 h-8 rounded-full object-cover border border-border"
                        />
                        <div>
                            <div className="flex items-center gap-1.5">
                                <span className="text-sm font-semibold text-text">
                                    {issue.reporter?.name || "Anonymous"}
                                </span>
                                {isVerified && (
                                    <Shield size={12} className="text-accent" fill="currentColor" />
                                )}
                            </div>
                            <span className="text-xs text-muted flex items-center gap-1">
                                <Clock size={10} />
                                {timeAgo(issue.createdAt)}
                            </span>
                        </div>
                    </div>
                    <div className="flex gap-1.5">
                        <Badge type="severity" value={issue.severity} pulse={issue.severity === "Critical"} />
                        <Badge type="status" value={issue.status} />
                    </div>
                </div>

                {/* Photo */}
                {issue.photoURL && (
                    <div className="relative rounded-xl overflow-hidden mb-3 aspect-video bg-surface">
                        <img
                            src={issue.photoURL}
                            alt={issue.type}
                            className="w-full h-full object-cover"
                            loading="lazy"
                        />
                        {isTrending && (
                            <div className="absolute top-2 left-2">
                                <Badge type="trending" />
                            </div>
                        )}
                    </div>
                )}

                {/* Issue Type + Description */}
                <div className="mb-3">
                    <h3 className="text-lg font-heading tracking-wide text-text flex items-center gap-2">
                        <span>{issue.emoji || "📋"}</span>
                        {issue.type || "Unknown Issue"}
                    </h3>
                    <p className="text-sm text-muted mt-1 line-clamp-2">
                        {issue.description}
                    </p>
                </div>

                {/* Authority */}
                <div className="flex items-center gap-2 text-xs text-muted mb-3 bg-surface/50 rounded-xl px-3 py-2">
                    <Building2 size={14} className="text-accent shrink-0" />
                    <div className="min-w-0">
                        <span className="font-semibold text-text">{issue.authority?.body}</span>
                        <span className="mx-1">·</span>
                        <span className="truncate">{issue.authority?.contractor}</span>
                    </div>
                </div>

                {/* Location + Upvote + SDG */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <span className="text-xs text-muted flex items-center gap-1">
                            <MapPin size={12} className="text-primary" />
                            {issue.location?.sector || "Gurugram"}
                        </span>
                        {issue.sdg && <Badge type="sdg" value={issue.sdg} />}
                    </div>

                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onUpvote?.(issue.id, issue.upvotedBy);
                        }}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-bold transition-all duration-200 ${hasUpvoted
                                ? "bg-primary text-white"
                                : "bg-surface text-muted border border-border hover:border-primary/40 hover:text-primary"
                            }`}
                    >
                        <ChevronUp size={16} />
                        <span>{issue.upvotes || 0}</span>
                    </button>
                </div>
            </div>
        </div>
    );
}
