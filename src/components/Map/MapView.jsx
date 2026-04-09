// MapView — Leaflet map with issue markers and controls
import React, { useState, useMemo } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from "react-leaflet";
import { useNavigate } from "react-router-dom";
import { Crosshair, Layers, Filter } from "lucide-react";
import Badge from "../shared/Badge";
import "leaflet/dist/leaflet.css";

const GURUGRAM_CENTER = [28.4595, 77.0266];

const SEVERITY_COLORS = {
    Critical: "#EF4444",
    High: "#F97316",
    Medium: "#F59E0B",
    Low: "#10B981",
};

function LocateControl() {
    const map = useMap();
    const handleLocate = () => {
        map.locate({ setView: true, maxZoom: 16 });
    };
    return (
        <button
            onClick={handleLocate}
            className="absolute bottom-24 right-3 z-[1000] w-10 h-10 bg-card border border-border rounded-xl flex items-center justify-center text-text hover:bg-surface transition-all shadow-lg"
        >
            <Crosshair size={18} />
        </button>
    );
}

export default function MapView({ issues = [] }) {
    const navigate = useNavigate();
    const [filter, setFilter] = useState("all");
    const [showHeatmap, setShowHeatmap] = useState(false);

    const filteredIssues = useMemo(() => {
        let filtered = issues.filter((i) => i.location?.lat && i.location?.lng);
        if (filter === "critical") {
            filtered = filtered.filter((i) => i.severity === "Critical");
        }
        return filtered;
    }, [issues, filter]);

    return (
        <div className="h-full relative">
            {/* Header */}
            <div className="absolute top-0 left-0 right-0 z-[1000] bg-bg/90 backdrop-blur-xl border-b border-border px-4 py-3">
                <h1 className="text-xl font-heading text-primary tracking-widest mb-2">
                    ISSUE MAP
                </h1>
                <div className="flex gap-2">
                    {["all", "critical"].map((f) => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${filter === f
                                    ? "bg-primary text-white"
                                    : "bg-card text-muted border border-border"
                                }`}
                        >
                            {f === "all" ? "All Issues" : "Critical Only"}
                        </button>
                    ))}
                    <button
                        onClick={() => setShowHeatmap(!showHeatmap)}
                        className={`px-3 py-1 rounded-full text-xs font-semibold transition-all flex items-center gap-1 ${showHeatmap
                                ? "bg-accent text-white"
                                : "bg-card text-muted border border-border"
                            }`}
                    >
                        <Layers size={12} />
                        Heatmap
                    </button>
                </div>
            </div>

            {/* Map */}
            <MapContainer
                center={GURUGRAM_CENTER}
                zoom={13}
                className="h-full w-full"
                zoomControl={false}
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {filteredIssues.map((issue) => (
                    <CircleMarker
                        key={issue.id}
                        center={[issue.location.lat, issue.location.lng]}
                        radius={showHeatmap ? 20 : 8}
                        fillColor={SEVERITY_COLORS[issue.severity] || SEVERITY_COLORS.Medium}
                        fillOpacity={showHeatmap ? 0.3 : 0.8}
                        stroke={!showHeatmap}
                        color={SEVERITY_COLORS[issue.severity] || SEVERITY_COLORS.Medium}
                        weight={2}
                    >
                        <Popup>
                            <div className="min-w-[200px]">
                                <div className="flex items-center gap-2 mb-2">
                                    <span className="text-lg">{issue.emoji}</span>
                                    <span className="font-bold text-sm">{issue.type}</span>
                                </div>
                                <p className="text-xs text-gray-600 mb-2 line-clamp-2">
                                    {issue.description}
                                </p>
                                <div className="flex gap-1 mb-2">
                                    <span
                                        className={`text-xs px-2 py-0.5 rounded-full font-semibold ${issue.severity === "Critical"
                                                ? "bg-red-100 text-red-700"
                                                : issue.severity === "High"
                                                    ? "bg-orange-100 text-orange-700"
                                                    : issue.severity === "Medium"
                                                        ? "bg-yellow-100 text-yellow-700"
                                                        : "bg-green-100 text-green-700"
                                            }`}
                                    >
                                        {issue.severity}
                                    </span>
                                    <span className="text-xs text-gray-500">
                                        {issue.location?.sector}
                                    </span>
                                </div>
                                <button
                                    onClick={() => navigate(`/issue/${issue.id}`)}
                                    className="text-xs bg-orange-500 text-white px-3 py-1 rounded-lg font-semibold hover:bg-orange-600"
                                >
                                    View Full →
                                </button>
                            </div>
                        </Popup>
                    </CircleMarker>
                ))}

                <LocateControl />
            </MapContainer>

            {/* Issue Count Overlay */}
            <div className="absolute bottom-20 left-3 z-[1000] bg-card/95 backdrop-blur-sm border border-border rounded-xl px-3 py-2">
                <span className="text-xs text-muted">
                    {filteredIssues.length} issue{filteredIssues.length !== 1 ? "s" : ""} on map
                </span>
            </div>
        </div>
    );
}
