// Badge — severity, status, sector, trending, verified badges
import React from "react";

const SEVERITY_MAP = {
    Critical: "severity-critical",
    High: "severity-high",
    Medium: "severity-medium",
    Low: "severity-low",
};

const STATUS_MAP = {
    Reported: "status-reported",
    Acknowledged: "status-acknowledged",
    "In Progress": "status-inprogress",
    Fixed: "status-fixed",
};

export default function Badge({ type = "severity", value, pulse = false, className = "" }) {
    switch (type) {
        case "severity":
            return (
                <span className={`severity-badge ${SEVERITY_MAP[value] || "severity-medium"} ${className}`}>
                    {pulse && value === "Critical" && (
                        <span
                            style={{
                                width: 6,
                                height: 6,
                                borderRadius: "50%",
                                background: "#FF5F5F",
                                display: "inline-block",
                                animation: "pulseDot 1.4s ease-in-out infinite",
                            }}
                        />
                    )}
                    {value}
                </span>
            );

        case "status":
            return (
                <span className={`status-pill ${STATUS_MAP[value] || "status-reported"} ${className}`}>
                    {value}
                </span>
            );

        case "sector":
            return (
                <span
                    className={className}
                    style={{
                        padding: "4px 10px",
                        borderRadius: 8,
                        fontSize: 11,
                        fontWeight: 700,
                        letterSpacing: "0.06em",
                        background: "rgba(255,255,255,0.06)",
                        color: "rgba(238,240,248,0.7)",
                        textTransform: "uppercase",
                    }}
                >
                    {value}
                </span>
            );

        case "trending":
            return (
                <span
                    className={className}
                    style={{
                        padding: "4px 10px",
                        borderRadius: 8,
                        fontSize: 11,
                        fontWeight: 800,
                        letterSpacing: "0.06em",
                        background: "rgba(255,69,0,0.15)",
                        color: "#FF8C00",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 4,
                    }}
                >
                    🔥 TRENDING
                </span>
            );

        case "verified":
            return (
                <span
                    className={className}
                    style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 3,
                        fontSize: 11,
                        fontWeight: 700,
                        color: "#00D4FF",
                    }}
                >
                    ✓ Verified Reporter
                </span>
            );

        case "achievement":
            return (
                <span
                    className={className}
                    style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                        padding: "6px 12px",
                        borderRadius: 12,
                        fontSize: 12,
                        fontWeight: 700,
                        background: value?.color || "rgba(255,255,255,0.05)",
                        color: value?.textColor || "#9E9EA8",
                    }}
                >
                    {value?.icon && <value.icon size={14} strokeWidth={2} />}
                    {value?.label}
                </span>
            );

        default:
            return (
                <span
                    className={className}
                    style={{
                        padding: "3px 8px",
                        borderRadius: 6,
                        fontSize: 11,
                        fontWeight: 600,
                        background: "rgba(255,255,255,0.05)",
                        color: "#5A6178",
                    }}
                >
                    {value}
                </span>
            );
    }
}
