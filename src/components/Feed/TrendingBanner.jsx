// TrendingBanner — orange gradient card that appears between feed cards
import React from "react";

export default function TrendingBanner({ issue }) {
    if (!issue) return null;

    const watchCount = issue.upvotes || 0;
    const location = issue.location?.sector || "Gurugram";

    return (
        <div className="trending-banner animate-trending-glow" style={{ margin: "4px 0" }}>
            <div style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                background: "rgba(255,69,0,0.2)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 22,
                flexShrink: 0,
            }}>
                🔥
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{
                    fontSize: 14,
                    fontWeight: 800,
                    color: "#FF8C00",
                    lineHeight: 1.3,
                }}>
                    {watchCount} citizens are watching {location}
                </p>
                <p style={{
                    fontSize: 12,
                    color: "rgba(238,240,248,0.5)",
                    fontWeight: 500,
                    marginTop: 2,
                }}>
                    Most upvoted issue in Gurugram today
                </p>
            </div>
        </div>
    );
}
