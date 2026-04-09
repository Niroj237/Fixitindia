// IssueDetail — full issue view with resolution tracker, authority card, complaint letter
import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    MapPin,
    Building2,
    Phone,
    ChevronUp,
    Share2,
    ExternalLink,
    Shield,
    Clock,
    Flag,
    FileText,
    ChevronDown,
} from "lucide-react";
import Badge from "../shared/Badge";
import { doc, onSnapshot } from "firebase/firestore";
import { db, isDemoMode } from "../../services/firebase";
import { useUpvote } from "../../hooks/useUpvote";
import { useIssues } from "../../hooks/useIssues";

const STATUS_STEPS = ["Reported", "Acknowledged", "In Progress", "Fixed"];

function timeAgo(timestamp) {
    if (!timestamp) return "";
    const seconds = Math.floor(
        (Date.now() - (timestamp.toDate ? timestamp.toDate() : new Date(timestamp)).getTime()) / 1000
    );
    if (seconds < 60) return "just now";
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
    return `${Math.floor(seconds / 604800)}w ago`;
}

export default function IssueDetail({ userId }) {
    const { id } = useParams();
    const navigate = useNavigate();
    const { toggleUpvote } = useUpvote();
    const [issue, setIssue] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showComplaint, setShowComplaint] = useState(false);
    const { issues: allIssues } = useIssues("all");

    useEffect(() => {
        if (!id) return;
        if (isDemoMode) {
            const found = allIssues.find((i) => i.id === id);
            setIssue(found || null);
            setLoading(false);
            return;
        }
        if (!db) { setLoading(false); return; }
        const unsubscribe = onSnapshot(doc(db, "issues", id), (snap) => {
            if (snap.exists()) {
                setIssue({ id: snap.id, ...snap.data() });
            }
            setLoading(false);
        });
        return () => unsubscribe();
    }, [id, allIssues]);

    if (loading) {
        return (
            <div className="h-full flex items-center justify-center">
                <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin-slow" />
            </div>
        );
    }

    if (!issue) {
        return (
            <div className="h-full flex flex-col items-center justify-center gap-4">
                <p className="text-muted">Issue not found</p>
                <button onClick={() => navigate(-1)} className="text-primary font-semibold">
                    Go Back
                </button>
            </div>
        );
    }

    const hasUpvoted = issue.upvotedBy?.includes(userId);
    const isTrending = issue.upvotes >= 100;
    const currentStepIndex = STATUS_STEPS.indexOf(issue.status);
    const isVerified = (issue.reporter?.reportsCount || 0) >= 5;

    const handleShare = () => {
        const text = `🚨 Civic Issue in ${issue.location?.sector}, Gurugram: ${issue.type} — ${issue.description} | Reported on FixIt India`;
        if (navigator.share) {
            navigator.share({ title: "FixIt India Report", text, url: window.location.href });
        } else {
            navigator.clipboard.writeText(text);
        }
    };

    return (
        <div className="h-full overflow-y-auto pb-24">
            {/* Photo Header */}
            <div className="relative">
                {issue.photoURL ? (
                    <img
                        src={issue.photoURL}
                        alt={issue.type}
                        className="w-full aspect-video object-cover"
                    />
                ) : (
                    <div className="w-full aspect-video bg-surface flex items-center justify-center">
                        <span className="text-6xl">{issue.emoji || "📋"}</span>
                    </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/30 to-transparent" />
                <button
                    onClick={() => navigate(-1)}
                    className="absolute top-4 left-4 w-10 h-10 bg-bg/60 backdrop-blur-sm rounded-full flex items-center justify-center text-text"
                >
                    <ArrowLeft size={20} />
                </button>
                {isTrending && (
                    <div className="absolute top-4 right-4">
                        <Badge type="trending" />
                    </div>
                )}
            </div>

            <div className="px-4 -mt-8 relative z-10 space-y-4">
                {/* Issue Title */}
                <div>
                    <h1 className="text-3xl font-heading tracking-wider text-text flex items-center gap-2">
                        <span>{issue.emoji || "📋"}</span>
                        {issue.type}
                    </h1>
                    <div className="flex gap-2 mt-2 flex-wrap">
                        <Badge type="severity" value={issue.severity} pulse={issue.severity === "Critical"} />
                        <Badge type="status" value={issue.status} />
                        {issue.sdg && <Badge type="sdg" value={issue.sdg} />}
                    </div>
                </div>

                {/* Description */}
                <p className="text-sm text-muted leading-relaxed">
                    {issue.description}
                </p>

                {/* Reporter */}
                <div className="flex items-center gap-3 bg-card border border-border rounded-2xl p-3">
                    <img
                        src={issue.reporter?.photoURL || "https://ui-avatars.com/api/?name=User&background=1C2030&color=EEF0F8"}
                        alt={issue.reporter?.name}
                        className="w-10 h-10 rounded-xl object-cover border border-border"
                    />
                    <div>
                        <div className="flex items-center gap-1.5">
                            <span className="text-sm font-semibold text-text">
                                {issue.reporter?.name || "Anonymous"}
                            </span>
                            {isVerified && <Shield size={12} className="text-accent" fill="currentColor" />}
                        </div>
                        <span className="text-xs text-muted flex items-center gap-1">
                            <Clock size={10} />
                            {timeAgo(issue.createdAt)}
                        </span>
                    </div>
                </div>

                {/* Location */}
                <div className="bg-card border border-border rounded-2xl p-4">
                    <div className="flex items-center gap-2 mb-2">
                        <MapPin size={16} className="text-primary" />
                        <span className="text-sm font-semibold text-text">Location</span>
                    </div>
                    <p className="text-sm text-muted mb-2">
                        {issue.location?.sector}, Ward {issue.location?.ward || "N/A"}, Gurugram
                    </p>
                    <p className="text-xs text-muted mb-3">
                        {issue.location?.lat?.toFixed(4)}, {issue.location?.lng?.toFixed(4)}
                    </p>
                    <a
                        href={`https://maps.google.com/?q=${issue.location?.lat},${issue.location?.lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-accent font-semibold"
                    >
                        <ExternalLink size={12} />
                        Open in Google Maps
                    </a>
                </div>

                {/* Authority Card */}
                <div className="bg-surface border border-border rounded-2xl p-4">
                    <div className="flex items-center gap-2 mb-3">
                        <Building2 size={16} className="text-accent" />
                        <span className="text-sm font-bold text-text">
                            Responsible Authority
                        </span>
                    </div>
                    <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                            <span className="text-muted">Body</span>
                            <span className="text-text font-semibold">{issue.authority?.name}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted">Zone</span>
                            <span className="text-text">{issue.authority?.zone}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted">Contractor</span>
                            <span className="text-text">{issue.authority?.contractor}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-muted">Contact</span>
                            <a
                                href={`tel:${issue.authority?.contact}`}
                                className="text-accent flex items-center gap-1"
                            >
                                <Phone size={12} />
                                {issue.authority?.contact}
                            </a>
                        </div>
                    </div>
                </div>

                {/* Resolution Progress Tracker */}
                <div className="bg-card border border-border rounded-2xl p-4">
                    <h3 className="text-sm font-heading tracking-wide text-primary mb-4">
                        RESOLUTION PROGRESS
                    </h3>
                    <div className="flex items-center justify-between relative">
                        <div className="absolute top-3 left-6 right-6 h-0.5 bg-border" />
                        {STATUS_STEPS.map((status, i) => {
                            const isComplete = i <= currentStepIndex;
                            const isCurrent = i === currentStepIndex;
                            const historyEntry = issue.statusHistory?.find((h) => h.status === status);
                            return (
                                <div key={status} className="relative flex flex-col items-center z-10">
                                    <div
                                        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${isComplete
                                            ? isCurrent
                                                ? "bg-primary text-white ring-4 ring-primary/20"
                                                : "bg-success text-white"
                                            : "bg-surface border border-border text-muted"
                                            }`}
                                    >
                                        {isComplete ? "✓" : i + 1}
                                    </div>
                                    <span
                                        className={`text-[10px] mt-1 font-semibold text-center w-16 ${isComplete ? "text-text" : "text-muted"
                                            }`}
                                    >
                                        {status}
                                    </span>
                                    {historyEntry && (
                                        <span className="text-[9px] text-muted mt-0.5">
                                            {new Date(historyEntry.timestamp).toLocaleDateString("en-IN", {
                                                day: "numeric",
                                                month: "short",
                                            })}
                                        </span>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Complaint Letter Accordion */}
                {issue.complaintLetter && (
                    <button
                        onClick={() => setShowComplaint(!showComplaint)}
                        className="w-full bg-card border border-border rounded-2xl overflow-hidden text-left"
                    >
                        <div className="flex items-center justify-between px-4 py-3">
                            <div className="flex items-center gap-2">
                                <FileText size={16} className="text-warning" />
                                <span className="text-sm font-semibold text-text">Complaint Letter</span>
                            </div>
                            <ChevronDown
                                size={16}
                                className={`text-muted transition-transform ${showComplaint ? "rotate-180" : ""}`}
                            />
                        </div>
                        {showComplaint && (
                            <div className="px-4 pb-4 text-xs text-muted whitespace-pre-line leading-relaxed border-t border-border pt-3">
                                {issue.complaintLetter}
                            </div>
                        )}
                    </button>
                )}

                {/* Action Buttons */}
                <div className="flex gap-3">
                    <button
                        onClick={() => toggleUpvote(issue.id, userId, issue.upvotedBy || [])}
                        className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl font-bold text-sm transition-all ${hasUpvoted
                            ? "bg-primary text-white"
                            : "bg-card border border-border text-text hover:border-primary/40"
                            }`}
                    >
                        <ChevronUp size={18} />
                        {hasUpvoted ? "Upvoted" : "Upvote"} · {issue.upvotes || 0}
                    </button>
                    <button
                        onClick={handleShare}
                        className="flex items-center justify-center gap-2 px-5 py-3 bg-card border border-border rounded-2xl text-text font-bold text-sm hover:border-accent/40 transition-all"
                    >
                        <Share2 size={16} className="text-accent" />
                        Share
                    </button>
                </div>

                {/* Report as Duplicate */}
                <button className="w-full flex items-center justify-center gap-2 py-2 text-xs text-muted hover:text-text transition-colors">
                    <Flag size={12} />
                    Report as duplicate
                </button>
            </div>
        </div>
    );
}
