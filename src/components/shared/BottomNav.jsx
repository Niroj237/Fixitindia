// Bottom Navigation — sticky 4-tab nav with active indicator
import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Home, Map, BarChart3, User } from "lucide-react";

const tabs = [
    { path: "/feed", icon: Home, label: "Feed" },
    { path: "/map", icon: Map, label: "Map" },
    { path: "/stats", icon: BarChart3, label: "Stats" },
    { path: "/profile", icon: User, label: "Profile" },
];

export default function BottomNav() {
    const location = useLocation();
    const navigate = useNavigate();

    return (
        <nav className="fixed bottom-0 left-0 right-0 z-50 bg-surface/95 backdrop-blur-xl border-t border-border">
            <div className="flex items-center justify-around h-16 max-w-lg mx-auto">
                {tabs.map(({ path, icon: Icon, label }) => {
                    const isActive = location.pathname === path;
                    return (
                        <button
                            key={path}
                            onClick={() => navigate(path)}
                            className={`flex flex-col items-center gap-0.5 px-4 py-2 rounded-xl transition-all duration-300 ${isActive
                                    ? "text-primary scale-105"
                                    : "text-muted hover:text-text"
                                }`}
                        >
                            <Icon size={22} strokeWidth={isActive ? 2.5 : 1.5} />
                            <span className="text-[10px] font-semibold tracking-wide">
                                {label}
                            </span>
                            {isActive && (
                                <span className="absolute -bottom-0 w-8 h-0.5 bg-primary rounded-full" />
                            )}
                        </button>
                    );
                })}
            </div>
        </nav>
    );
}
