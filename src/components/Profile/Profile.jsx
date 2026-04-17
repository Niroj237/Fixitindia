// Profile — user info, impact score ring, achievements, stats, settings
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
    Star,
} from "lucide-react";
import Badge from "../shared/Badge";
import { doc, onSnapshot } from "firebase/firestore";
import { db, isDemoMode } from "../../services/firebase";
import { useIssues } from "../../hooks/useIssues";
import { useImpact } from "../../hooks/useImpact";

// Impact Score Ring (SVG) with gradient
function ImpactRing({ score, progress }) {
    const radius = 48;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (progress / 100) * circumference;

    return (
        <div style={{
            position: "relative",
            width: 120,
            height: 120,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
        }}>
            <svg width="120" height="120">
                {/* Bg ring */}
                <circle
                    cx="60" cy="60" r={radius}
                    fill="none"
                    stroke="rgba(255,255,255,0.04)"
                    strokeWidth="6"
                />
                {/* Progress */}
                <circle
                    cx="60" cy="60" r={radius}
                    fill="none"
                    stroke="url(#impactGrad)"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    style={{
                        transition: "stroke-dashoffset 1.5s cubic-bezier(0.16,1,0.3,1)",
                        transform: "rotate(-90deg)",
                        transformOrigin: "center",
                    }}
                />
                <defs>
                    <linearGradient id="impactGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#FF4500" />
                        <stop offset="100%" stopColor="#FF8C00" />
                    </linearGradient>
                </defs>
            </svg>
            <div style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
            }}>
                <span style={{
                    fontFamily: "'Bebas Neue', sans-serif",
                    fontSize: 32,
                    color: "#EEF0F8",
                    lineHeight: 1,
                }}>
                    {score}
                </span>
                <span style={{ fontSize: 10, fontWeight: 700, color: "#5A6178", letterSpacing: "0.08em" }}>
                    IMPACT
                </span>
            </div>
        </div>
    );
}

export default function Profile({ user, userProfile, onSignOut }) {
    const navigate = useNavigate();
    const [profile, setProfile] = useState(userProfile);
    const { issues: myIssues } = useIssues("myreports", user?.uid);

    useEffect(() => {
        if (isDemoMode || !user?.uid || !db) return;
        const unsubscribe = onSnapshot(doc(db, "users", user.uid), (snap) => {
            if (snap.exists()) setProfile(snap.data());
        });
        return () => unsubscribe();
    }, [user?.uid]);

    const isVerified = (profile?.reportsCount || 0) >= 5;
    const fixedCount = myIssues.filter((i) => i.status === "Fixed").length;
    const { score, nextMilestone, progress, badges } = useImpact(profile, fixedCount);

    const STATUS_COLORS = {
        Reported: "#FF4500",
        Acknowledged: "#F59E0B",
        "In Progress": "#3B82F6",
        Fixed: "#00E096",
    };

    const initials = (user?.displayName || "A").split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);

    return (
        <div className="h-full overflow-y-auto no-scrollbar" style={{ paddingBottom: 90 }}>
            {/* Header */}
            <div className="glass-strong" style={{
                position: "sticky",
                top: 0,
                zIndex: 30,
                padding: "16px 20px",
            }}>
                <h1 style={{
                    fontFamily: "'Bebas Neue', sans-serif",
                    fontSize: 22,
                    letterSpacing: "0.06em",
                    color: "#EEF0F8",
                }}>
                    PROFILE
                </h1>
            </div>

            <div style={{ padding: "16px 16px" }}>
                {/* User Card + Impact Ring */}
                <div className="card-enter" style={{
                    background: "#131720",
                    borderRadius: 20,
                    padding: 24,
                    marginBottom: 16,
                }}>
                    <div style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 20,
                    }}>
                        <div style={{ position: "relative" }}>
                            {user?.photoURL ? (
                                <img
                                    src={user.photoURL}
                                    alt={user.displayName}
                                    style={{
                                        width: 60,
                                        height: 60,
                                        borderRadius: 18,
                                        objectFit: "cover",
                                    }}
                                />
                            ) : (
                                <div style={{
                                    width: 60,
                                    height: 60,
                                    borderRadius: 18,
                                    background: "linear-gradient(135deg, #FF4500, #FF8C00)",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    fontSize: 22,
                                    fontWeight: 800,
                                    color: "white",
                                }}>
                                    {initials}
                                </div>
                            )}
                            {isVerified && (
                                <div style={{
                                    position: "absolute",
                                    bottom: -3,
                                    right: -3,
                                    width: 22,
                                    height: 22,
                                    borderRadius: 7,
                                    background: "#00D4FF",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    border: "2px solid #131720",
                                }}>
                                    <Shield size={11} color="#07080F" fill="#07080F" strokeWidth={2.5} />
                                </div>
                            )}
                        </div>

                        <div style={{ flex: 1, minWidth: 0 }}>
                            <h2 style={{
                                fontSize: 18,
                                fontWeight: 800,
                                color: "#EEF0F8",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                            }}>
                                {user?.displayName || "Anonymous"}
                            </h2>
                            <p style={{ fontSize: 12, color: "#5A6178", marginTop: 2 }}>
                                {user?.email}
                            </p>
                            {isVerified && (
                                <div style={{ marginTop: 6 }}>
                                    <Badge type="verified" />
                                </div>
                            )}
                        </div>

                        <ImpactRing score={score} progress={progress} />
                    </div>

                    <p style={{
                        fontSize: 12,
                        color: "#5A6178",
                        textAlign: "center",
                        marginTop: 16,
                        fontWeight: 600,
                    }}>
                        {nextMilestone - score > 0
                            ? `${nextMilestone - score} points to next milestone`
                            : "Maximum milestone reached 🏆"}
                    </p>
                </div>

                {/* Achievement Badges */}
                {badges.length > 0 && (
                    <div className="card-enter" style={{ animationDelay: "60ms", marginBottom: 16 }}>
                        <h3 style={{
                            fontFamily: "'Bebas Neue', sans-serif",
                            fontSize: 16,
                            letterSpacing: "0.06em",
                            color: "#EEF0F8",
                            marginBottom: 10,
                            paddingLeft: 4,
                        }}>
                            ACHIEVEMENTS
                        </h3>
                        <div className="no-scrollbar" style={{
                            display: "flex",
                            gap: 8,
                            overflowX: "auto",
                            paddingBottom: 4,
                        }}>
                            {badges.map((badge) => (
                                <Badge
                                    key={badge.id}
                                    type="achievement"
                                    value={badge}
                                    className="shrink-0"
                                />
                            ))}
                        </div>
                    </div>
                )}

                {/* Stats Row */}
                <div style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr 1fr",
                    gap: 10,
                    marginBottom: 16,
                }}>
                    {[
                        { label: "Reports", value: profile?.reportsCount || 0, icon: FileText, color: "#FF4500" },
                        { label: "Upvotes", value: profile?.upvotesGiven || 0, icon: Star, color: "#FF8C00" },
                        { label: "Fixed", value: fixedCount, icon: CheckCircle2, color: "#00E096" },
                    ].map(({ label, value, icon: Icon, color }, i) => (
                        <div
                            key={label}
                            className="card-enter"
                            style={{
                                animationDelay: `${(i + 2) * 60}ms`,
                                background: "#131720",
                                borderRadius: 16,
                                padding: "18px 12px",
                                textAlign: "center",
                            }}
                        >
                            <Icon size={18} color={color} strokeWidth={1.5} style={{ margin: "0 auto 8px" }} />
                            <p style={{
                                fontFamily: "'Bebas Neue', sans-serif",
                                fontSize: 26,
                                color: "#EEF0F8",
                                lineHeight: 1,
                            }}>
                                {value}
                            </p>
                            <p style={{ fontSize: 11, color: "#5A6178", fontWeight: 600, marginTop: 4 }}>
                                {label}
                            </p>
                        </div>
                    ))}
                </div>

                {/* My Reports */}
                <div className="card-enter" style={{
                    animationDelay: "300ms",
                    background: "#131720",
                    borderRadius: 20,
                    padding: 20,
                    marginBottom: 16,
                }}>
                    <h3 style={{
                        fontFamily: "'Bebas Neue', sans-serif",
                        fontSize: 16,
                        letterSpacing: "0.06em",
                        color: "#EEF0F8",
                        marginBottom: 14,
                    }}>
                        MY REPORTS
                    </h3>
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                        {myIssues.length === 0 ? (
                            <p style={{ fontSize: 13, color: "#5A6178", textAlign: "center", padding: "24px 0" }}>
                                No reports yet. Start by reporting a civic issue!
                            </p>
                        ) : (
                            myIssues.slice(0, 10).map((issue) => (
                                <button
                                    key={issue.id}
                                    onClick={() => navigate(`/issue/${issue.id}`)}
                                    style={{
                                        width: "100%",
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 12,
                                        padding: "12px 14px",
                                        borderRadius: 14,
                                        background: "rgba(255,255,255,0.02)",
                                        textAlign: "left",
                                        transition: "background 0.2s ease",
                                    }}
                                >
                                    <span style={{ fontSize: 22 }}>{issue.emoji || "📋"}</span>
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <p style={{
                                            fontSize: 14,
                                            fontWeight: 700,
                                            color: "#EEF0F8",
                                            overflow: "hidden",
                                            textOverflow: "ellipsis",
                                            whiteSpace: "nowrap",
                                        }}>
                                            {issue.type}
                                        </p>
                                        <p style={{ fontSize: 12, color: "#5A6178" }}>
                                            {issue.location?.sector}
                                        </p>
                                    </div>
                                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
                                        <span style={{
                                            width: 8,
                                            height: 8,
                                            borderRadius: "50%",
                                            background: STATUS_COLORS[issue.status] || "#5A6178",
                                        }} />
                                        <span style={{ fontSize: 12, color: "#5A6178", fontWeight: 600 }}>
                                            {issue.status}
                                        </span>
                                        <ChevronRight size={14} color="#2A2E3D" strokeWidth={1.5} />
                                    </div>
                                </button>
                            ))
                        )}
                    </div>
                </div>

                {/* Settings */}
                <div className="card-enter" style={{
                    animationDelay: "360ms",
                    background: "#131720",
                    borderRadius: 20,
                    overflow: "hidden",
                    marginBottom: 16,
                }}>
                    <h3 style={{
                        fontFamily: "'Bebas Neue', sans-serif",
                        fontSize: 16,
                        letterSpacing: "0.06em",
                        color: "#EEF0F8",
                        padding: "20px 20px 12px",
                    }}>
                        SETTINGS
                    </h3>
                    {[
                        { icon: Bell, label: "Notifications", desc: "Push alerts for updates" },
                        { icon: MapPin, label: "Location", desc: "GPS permissions" },
                        { icon: Settings, label: "Preferences", desc: "App settings" },
                    ].map(({ icon: Icon, label, desc }, i) => (
                        <button
                            key={label}
                            style={{
                                width: "100%",
                                display: "flex",
                                alignItems: "center",
                                gap: 12,
                                padding: "14px 20px",
                                textAlign: "left",
                                borderTop: i > 0 ? "1px solid rgba(28,32,48,0.3)" : "none",
                                transition: "background 0.2s ease",
                            }}
                        >
                            <div style={{
                                width: 36,
                                height: 36,
                                borderRadius: 10,
                                background: "rgba(255,255,255,0.04)",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                            }}>
                                <Icon size={16} color="#5A6178" strokeWidth={1.5} />
                            </div>
                            <div style={{ flex: 1 }}>
                                <p style={{ fontSize: 14, fontWeight: 700, color: "#EEF0F8" }}>{label}</p>
                                <p style={{ fontSize: 12, color: "#5A6178" }}>{desc}</p>
                            </div>
                            <ChevronRight size={16} color="#2A2E3D" strokeWidth={1.5} />
                        </button>
                    ))}
                </div>

                {/* Sign Out */}
                <button
                    onClick={onSignOut}
                    style={{
                        width: "100%",
                        padding: "14px",
                        borderRadius: 16,
                        background: "rgba(239,68,68,0.06)",
                        border: "1px solid rgba(239,68,68,0.12)",
                        color: "rgba(239,68,68,0.75)",
                        fontSize: 15,
                        fontWeight: 800,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 8,
                        transition: "all 0.2s ease",
                    }}
                >
                    <LogOut size={16} strokeWidth={2} />
                    Sign Out
                </button>
            </div>
        </div>
    );
}
