// Profile — user info, stats, my reports, settings
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
    Shield,
    FileText,
    ChevronUp,
    CheckCircle2,
    LogOut,
    Bell,
    MapPin,
    Settings,
    ChevronRight,
} from "lucide-react";
import Badge from "../shared/Badge";
import { doc, onSnapshot } from "firebase/firestore";
import { db, isDemoMode } from "../../services/firebase";
import { useIssues } from "../../hooks/useIssues";

export default function Profile({ user, userProfile, onSignOut }) {
    const navigate = useNavigate();
    const [profile, setProfile] = useState(userProfile);
    const { issues: myIssues } = useIssues("myreports", user?.uid);

    // Listen for profile updates
    useEffect(() => {
        if (isDemoMode || !user?.uid || !db) return;
        const unsubscribe = onSnapshot(doc(db, "users", user.uid), (snap) => {
            if (snap.exists()) setProfile(snap.data());
        });
        return () => unsubscribe();
    }, [user?.uid]);

    const isVerified = (profile?.reportsCount || 0) >= 5;
    const fixedCount = myIssues.filter((i) => i.status === "Fixed").length;

    const STATUS_COLORS = {
        Reported: "bg-reported",
        Acknowledged: "bg-acknowledged",
        "In Progress": "bg-inprogress",
        Fixed: "bg-fixed",
    };

    return (
        <div className="h-full overflow-y-auto pb-24">
            {/* Header */}
            <div className="sticky top-0 z-30 bg-bg/95 backdrop-blur-xl border-b border-border px-4 py-3">
                <h1 className="text-2xl font-heading text-primary tracking-widest">
                    PROFILE
                </h1>
            </div>

            <div className="px-4 py-6 space-y-5">
                {/* User Card */}
                <div className="bg-card border border-border rounded-2xl p-5 flex items-center gap-4 card-enter">
                    <img
                        src={
                            user?.photoURL ||
                            "https://ui-avatars.com/api/?name=User&background=1C2030&color=EEF0F8&size=80"
                        }
                        alt={user?.displayName}
                        className="w-16 h-16 rounded-2xl object-cover border-2 border-border"
                    />
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                            <h2 className="text-lg font-bold text-text truncate">
                                {user?.displayName || "Anonymous"}
                            </h2>
                            {isVerified && (
                                <Shield size={16} className="text-accent" fill="currentColor" />
                            )}
                        </div>
                        {isVerified && (
                            <Badge type="verified" className="mt-1" />
                        )}
                        <p className="text-xs text-muted mt-1">
                            {user?.email}
                        </p>
                    </div>
                </div>

                {/* Stats Row */}
                <div className="grid grid-cols-3 gap-3">
                    {[
                        { label: "Reports", value: profile?.reportsCount || 0, icon: FileText, color: "text-primary" },
                        { label: "Upvotes", value: profile?.upvotesGiven || 0, icon: ChevronUp, color: "text-accent" },
                        { label: "Fixed", value: fixedCount, icon: CheckCircle2, color: "text-success" },
                    ].map(({ label, value, icon: Icon, color }) => (
                        <div
                            key={label}
                            className="bg-card border border-border rounded-2xl p-3 text-center card-enter"
                        >
                            <Icon size={18} className={`${color} mx-auto mb-1`} />
                            <p className="text-xl font-heading text-text">{value}</p>
                            <p className="text-[10px] text-muted font-semibold">{label}</p>
                        </div>
                    ))}
                </div>

                {/* My Reports */}
                <div className="bg-card border border-border rounded-2xl p-4">
                    <h3 className="text-sm font-heading tracking-wide text-primary mb-3">
                        MY REPORTS
                    </h3>
                    <div className="space-y-3">
                        {myIssues.length === 0 ? (
                            <p className="text-xs text-muted text-center py-4">
                                No reports yet. Start by reporting a civic issue!
                            </p>
                        ) : (
                            myIssues.slice(0, 10).map((issue) => (
                                <button
                                    key={issue.id}
                                    onClick={() => navigate(`/issue/${issue.id}`)}
                                    className="w-full flex items-center gap-3 bg-surface rounded-xl p-3 hover:bg-border/30 transition-all text-left"
                                >
                                    <span className="text-xl">{issue.emoji || "📋"}</span>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-semibold text-text truncate">
                                            {issue.type}
                                        </p>
                                        <p className="text-xs text-muted truncate">
                                            {issue.location?.sector}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span
                                            className={`w-2 h-2 rounded-full ${STATUS_COLORS[issue.status] || "bg-muted"
                                                }`}
                                        />
                                        <span className="text-xs text-muted">{issue.status}</span>
                                        <ChevronRight size={14} className="text-muted" />
                                    </div>
                                </button>
                            ))
                        )}
                    </div>
                </div>

                {/* Settings */}
                <div className="bg-card border border-border rounded-2xl overflow-hidden">
                    <h3 className="text-sm font-heading tracking-wide text-primary px-4 pt-4 pb-2">
                        SETTINGS
                    </h3>
                    {[
                        { icon: Bell, label: "Notifications", desc: "Push alerts for updates" },
                        { icon: MapPin, label: "Location", desc: "GPS permissions" },
                        { icon: Settings, label: "Preferences", desc: "App settings" },
                    ].map(({ icon: Icon, label, desc }) => (
                        <button
                            key={label}
                            className="w-full flex items-center gap-3 px-4 py-3 hover:bg-surface/50 transition-all text-left border-t border-border"
                        >
                            <Icon size={18} className="text-muted" />
                            <div className="flex-1">
                                <p className="text-sm font-semibold text-text">{label}</p>
                                <p className="text-xs text-muted">{desc}</p>
                            </div>
                            <ChevronRight size={16} className="text-muted" />
                        </button>
                    ))}
                </div>

                {/* Sign Out */}
                <button
                    onClick={onSignOut}
                    className="w-full py-3 bg-critical/10 border border-critical/20 text-critical font-semibold rounded-2xl flex items-center justify-center gap-2 hover:bg-critical/20 transition-all"
                >
                    <LogOut size={18} />
                    Sign Out
                </button>
            </div>
        </div>
    );
}
