// FilterBar — horizontal scrollable filter pills
import React from "react";

const FILTERS = [
    { id: "all", label: "All", icon: null },
    { id: "critical", label: "Critical", icon: "🔴" },
    { id: "nearme", label: "Near Me", icon: "📍" },
    { id: "trending", label: "Trending", icon: "🔥" },
];

export default function FilterBar({ active, onChange }) {
    return (
        <div
            className="no-scrollbar"
            style={{
                display: "flex",
                gap: 8,
                padding: "0 20px 14px",
                overflowX: "auto",
            }}
        >
            {FILTERS.map(({ id, label, icon }) => (
                <button
                    key={id}
                    onClick={() => onChange(id)}
                    className={`filter-pill ${active === id ? "active" : "inactive"}`}
                >
                    {icon && <span style={{ fontSize: 12 }}>{icon}</span>}
                    {label}
                </button>
            ))}
        </div>
    );
}
