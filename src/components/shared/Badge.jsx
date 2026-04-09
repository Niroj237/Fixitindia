// Badge component — severity, status, SDG, trending, verified badges
import React from "react";

const SEVERITY_STYLES = {
    Critical: "bg-critical/20 text-critical border-critical/30",
    High: "bg-high/20 text-high border-high/30",
    Medium: "bg-medium/20 text-medium border-medium/30",
    Low: "bg-low/20 text-low border-low/30",
};

const STATUS_STYLES = {
    Reported: "bg-reported/20 text-reported border-reported/30",
    Acknowledged: "bg-acknowledged/20 text-acknowledged border-acknowledged/30",
    "In Progress": "bg-inprogress/20 text-inprogress border-inprogress/30",
    Fixed: "bg-fixed/20 text-fixed border-fixed/30",
};

export default function Badge({ type = "severity", value, pulse = false, className = "" }) {
    let styles = "";
    let label = value;

    switch (type) {
        case "severity":
            styles = SEVERITY_STYLES[value] || SEVERITY_STYLES.Medium;
            break;
        case "status":
            styles = STATUS_STYLES[value] || STATUS_STYLES.Reported;
            break;
        case "trending":
            styles = "bg-primary/20 text-primary border-primary/30";
            label = "🔥 Trending";
            break;
        case "verified":
            styles = "bg-success/20 text-success border-success/30";
            label = "✓ Verified";
            break;
        case "sdg":
            styles = "bg-accent/15 text-accent border-accent/30";
            label = `SDG ${value}`;
            break;
        case "ai":
            styles = "bg-success/15 text-success border-success/30";
            label = "✨ AI Detected";
            break;
        default:
            styles = "bg-border text-muted border-border";
    }

    return (
        <span
            className={`inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-semibold rounded-full border ${styles} ${pulse ? "animate-pulse-dot" : ""
                } ${className}`}
        >
            {pulse && type === "severity" && value === "Critical" && (
                <span className="w-2 h-2 bg-critical rounded-full animate-pulse-dot" />
            )}
            {label}
        </span>
    );
}
