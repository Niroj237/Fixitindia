// FilterBar — filter pills for issue feed
import React from "react";
import { Flame, MapPin, AlertTriangle, FileText } from "lucide-react";

const filters = [
    { key: "all", label: "All", icon: Flame },
    { key: "nearme", label: "Near Me", icon: MapPin },
    { key: "critical", label: "Critical", icon: AlertTriangle },
    { key: "myreports", label: "My Reports", icon: FileText },
];

export default function FilterBar({ active, onChange }) {
    return (
        <div className="flex gap-2 px-4 py-3 overflow-x-auto no-scrollbar">
            {filters.map(({ key, label, icon: Icon }) => (
                <button
                    key={key}
                    onClick={() => onChange(key)}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all duration-200 ${active === key
                            ? "bg-primary text-white shadow-lg shadow-primary/25"
                            : "bg-card text-muted border border-border hover:border-primary/30 hover:text-text"
                        }`}
                >
                    <Icon size={14} />
                    {label}
                </button>
            ))}
        </div>
    );
}
