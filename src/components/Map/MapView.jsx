// MapView — Full screen Leaflet with custom emoji markers, bottom sheet on tap
import React, { useState, useMemo } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import { useNavigate } from "react-router-dom";
import { Crosshair, Layers, Navigation } from "lucide-react";
import L from "leaflet";
import Badge from "../shared/Badge";
import "leaflet/dist/leaflet.css";

const GURUGRAM_CENTER = [28.4595, 77.0266];

// Custom emoji marker factory — size based on upvote count
function createEmojiIcon(emoji, upvotes = 0) {
    const size = Math.min(24 + Math.floor((upvotes || 0) / 20) * 4, 48);
    return L.divIcon({
        html: `<div style="
            font-size: ${size}px;
            line-height: 1;
            filter: drop-shadow(0 2px 6px rgba(0,0,0,0.5));
            cursor: pointer;
            text-align: center;
        ">${emoji}</div>`,
        className: "",
        iconSize: [size + 8, size + 8],
        iconAnchor: [(size + 8) / 2, (size + 8) / 2],
    });
}

const TYPE_EMOJI_MAP = {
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

function LocateControl() {
    const map = useMap();
    const handleLocate = () => {
        map.locate({ setView: true, maxZoom: 16 });
    };
    return (
        <button
            onClick={handleLocate}
            style={{
                position: "absolute",
                bottom: 100,
                right: 16,
                zIndex: 1000,
                width: 44,
                height: 44,
                borderRadius: 14,
                background: "rgba(7,8,15,0.85)",
                backdropFilter: "blur(20px)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#EEF0F8",
                border: "1px solid rgba(28,32,48,0.5)",
            }}
        >
            <Navigation size={18} strokeWidth={1.5} />
        </button>
    );
}

export default function MapView({ issues = [] }) {
    const navigate = useNavigate();
    const [filter, setFilter] = useState("all");
    const [selectedIssue, setSelectedIssue] = useState(null);

    const filteredIssues = useMemo(() => {
        let filtered = issues.filter((i) => i.location?.lat && i.location?.lng);
        if (filter === "critical") {
            filtered = filtered.filter((i) => i.severity === "Critical");
        }
        return filtered;
    }, [issues, filter]);

    return (
        <div style={{ height: "100%", position: "relative" }}>
            {/* Floating Header */}
            <div style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                zIndex: 1000,
                background: "rgba(7,8,15,0.88)",
                backdropFilter: "blur(40px)",
                padding: "16px 20px",
            }}>
                <h1 style={{
                    fontFamily: "'Bebas Neue', sans-serif",
                    fontSize: 22,
                    letterSpacing: "0.06em",
                    color: "#EEF0F8",
                    marginBottom: 12,
                }}>
                    ISSUE MAP
                </h1>
                <div style={{ display: "flex", gap: 8 }}>
                    {["all", "critical"].map((f) => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`filter-pill ${filter === f ? "active" : "inactive"}`}
                            style={{ padding: "6px 14px", fontSize: 12 }}
                        >
                            {f === "critical" && <span style={{ fontSize: 10 }}>🔴</span>}
                            {f === "all" ? "All Issues" : "Critical Only"}
                        </button>
                    ))}
                </div>
            </div>

            {/* Map */}
            <MapContainer
                center={GURUGRAM_CENTER}
                zoom={13}
                style={{ height: "100%", width: "100%" }}
                zoomControl={false}
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {filteredIssues.map((issue) => {
                    const emoji = issue.emoji || TYPE_EMOJI_MAP[issue.type] || "📍";
                    return (
                        <Marker
                            key={issue.id}
                            position={[issue.location.lat, issue.location.lng]}
                            icon={createEmojiIcon(emoji, issue.upvotes)}
                            eventHandlers={{
                                click: () => setSelectedIssue(issue),
                            }}
                        />
                    );
                })}

                <LocateControl />
            </MapContainer>

            {/* Issue count overlay */}
            <div style={{
                position: "absolute",
                bottom: 88,
                left: 16,
                zIndex: 1000,
                padding: "8px 16px",
                borderRadius: 12,
                background: "rgba(7,8,15,0.85)",
                backdropFilter: "blur(20px)",
                border: "1px solid rgba(28,32,48,0.5)",
            }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: "#8A8FA0" }}>
                    {filteredIssues.length} issue{filteredIssues.length !== 1 ? "s" : ""} on map
                </span>
            </div>

            {/* Bottom sheet on tap */}
            {selectedIssue && (
                <>
                    {/* Backdrop */}
                    <div
                        onClick={() => setSelectedIssue(null)}
                        style={{
                            position: "absolute",
                            inset: 0,
                            zIndex: 1001,
                            background: "rgba(0,0,0,0.3)",
                        }}
                    />
                    {/* Sheet */}
                    <div
                        className="animate-drawer"
                        style={{
                            position: "absolute",
                            bottom: 0,
                            left: 0,
                            right: 0,
                            zIndex: 1002,
                            background: "#131720",
                            borderRadius: "24px 24px 0 0",
                            padding: "20px 20px 32px",
                            maxHeight: "50vh",
                            overflowY: "auto",
                        }}
                    >
                        {/* Drag handle */}
                        <div style={{
                            width: 36,
                            height: 4,
                            borderRadius: 2,
                            background: "rgba(255,255,255,0.12)",
                            margin: "0 auto 20px",
                        }} />

                        <div style={{
                            display: "flex",
                            alignItems: "flex-start",
                            gap: 14,
                            marginBottom: 16,
                        }}>
                            <span style={{ fontSize: 40 }}>
                                {selectedIssue.emoji || TYPE_EMOJI_MAP[selectedIssue.type] || "📍"}
                            </span>
                            <div style={{ flex: 1 }}>
                                <h3 style={{
                                    fontFamily: "'Bebas Neue', sans-serif",
                                    fontSize: 22,
                                    letterSpacing: "0.04em",
                                    color: "#EEF0F8",
                                    marginBottom: 6,
                                }}>
                                    {selectedIssue.type}
                                </h3>
                                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
                                    <Badge type="severity" value={selectedIssue.severity} />
                                    <Badge type="status" value={selectedIssue.status} />
                                </div>
                                <p className="line-clamp-2" style={{
                                    fontSize: 13,
                                    color: "rgba(238,240,248,0.6)",
                                    lineHeight: 1.5,
                                }}>
                                    {selectedIssue.description}
                                </p>
                            </div>
                        </div>

                        <div style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 8,
                            marginBottom: 16,
                            padding: "10px 14px",
                            borderRadius: 12,
                            background: "rgba(255,255,255,0.03)",
                        }}>
                            <span style={{ fontSize: 14 }}>📍</span>
                            <span style={{ fontSize: 13, color: "#8A8FA0", fontWeight: 600 }}>
                                {selectedIssue.location?.sector || "Gurugram"}
                            </span>
                            <span style={{ color: "rgba(255,255,255,0.15)" }}>·</span>
                            <span style={{ fontSize: 13, color: "#FF8C00", fontWeight: 700 }}>
                                {selectedIssue.upvotes || 0} upvotes
                            </span>
                        </div>

                        <button
                            onClick={() => {
                                setSelectedIssue(null);
                                navigate(`/issue/${selectedIssue.id}`);
                            }}
                            className="gradient-primary"
                            style={{
                                width: "100%",
                                padding: "14px",
                                borderRadius: 16,
                                fontSize: 15,
                                fontWeight: 800,
                                color: "white",
                                letterSpacing: "0.02em",
                            }}
                        >
                            View Full Details
                        </button>
                    </div>
                </>
            )}
        </div>
    );
}
