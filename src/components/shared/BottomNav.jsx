// BottomNav — 5 tabs, icons only, raised orange camera center button
import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Home, Map, BarChart3, User, Camera } from "lucide-react";

const tabs = [
    { path: "/feed", icon: Home },
    { path: "/map", icon: Map },
    { path: "/report", icon: Camera, isCenter: true },
    { path: "/stats", icon: BarChart3 },
    { path: "/profile", icon: User },
];

export default function BottomNav() {
    const location = useLocation();
    const navigate = useNavigate();

    return (
        <nav className="bottom-nav">
            <div className="bottom-nav-inner">
                {tabs.map(({ path, icon: Icon, isCenter }) => {
                    const isActive = location.pathname === path;

                    if (isCenter) {
                        return (
                            <button
                                key={path}
                                onClick={() => navigate(path)}
                                className="camera-tab animate-camera-glow"
                                aria-label="Report an issue"
                            >
                                <Camera size={24} color="white" strokeWidth={2.5} />
                            </button>
                        );
                    }

                    return (
                        <button
                            key={path}
                            onClick={() => navigate(path)}
                            className={`nav-tab ${isActive ? "active" : ""}`}
                        >
                            <Icon
                                size={22}
                                strokeWidth={isActive ? 2.2 : 1.5}
                                fill={isActive ? "currentColor" : "none"}
                            />
                            {isActive && <span className="active-dot" />}
                        </button>
                    );
                })}
            </div>
        </nav>
    );
}
