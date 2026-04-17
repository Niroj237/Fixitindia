// Stats Dashboard — Spotify Wrapped style with count-up numbers, sliding leaderboard
import React, { useMemo, useState, useEffect, useRef } from "react";
import {
    BarChart3,
    TrendingUp,
    AlertTriangle,
    CheckCircle2,
    Building2,
    Target,
    Award,
} from "lucide-react";
import { SDG_MAP } from "../../constants/sectors";

// Count-up animation hook
function useCountUp(target, duration = 1500) {
    const [count, setCount] = useState(0);
    const startedRef = useRef(false);

    useEffect(() => {
        if (startedRef.current || target === 0) return;
        startedRef.current = true;
        const startTime = Date.now();
        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            // Ease out cubic
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.floor(eased * target));
            if (progress < 1) requestAnimationFrame(animate);
        };
        requestAnimationFrame(animate);
    }, [target, duration]);

    return count;
}

function CountUpNumber({ value, suffix = "", style }) {
    const animated = useCountUp(typeof value === "number" ? value : 0);
    return <span style={style}>{animated}{suffix}</span>;
}

function ProgressBar({ value, max, color = "#FF4500" }) {
    const pct = max > 0 ? Math.round((value / max) * 100) : 0;
    const [width, setWidth] = useState(0);

    useEffect(() => {
        setTimeout(() => setWidth(pct), 200);
    }, [pct]);

    return (
        <div style={{
            width: "100%",
            height: 6,
            borderRadius: 3,
            background: "rgba(255,255,255,0.04)",
            overflow: "hidden",
        }}>
            <div style={{
                height: "100%",
                borderRadius: 3,
                background: color,
                width: `${width}%`,
                transition: "width 1s cubic-bezier(0.16,1,0.3,1)",
            }} />
        </div>
    );
}

export default function Stats({ issues = [] }) {
    const stats = useMemo(() => {
        const total = issues.length;
        const fixed = issues.filter((i) => i.status === "Fixed").length;
        const critical = issues.filter((i) => i.severity === "Critical").length;
        const resRate = total > 0 ? Math.round((fixed / total) * 100) : 0;

        // Area breakdown
        const areaMap = {};
        issues.forEach((i) => {
            const area = i.location?.sector || "Unknown";
            if (!areaMap[area]) areaMap[area] = { total: 0, fixed: 0 };
            areaMap[area].total++;
            if (i.status === "Fixed") areaMap[area].fixed++;
        });
        const worstAreas = Object.entries(areaMap)
            .map(([name, data]) => ({
                name,
                count: data.total,
                fixRate: data.total > 0 ? Math.round((data.fixed / data.total) * 100) : 0,
            }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 5);

        // Authority
        const authMap = {};
        issues.forEach((i) => {
            const body = i.authority?.body || "Unknown";
            if (!authMap[body]) authMap[body] = { assigned: 0, resolved: 0 };
            authMap[body].assigned++;
            if (i.status === "Fixed") authMap[body].resolved++;
        });
        const authorities = Object.entries(authMap).map(([name, data]) => ({
            name,
            assigned: data.assigned,
            resolved: data.resolved,
            rate: data.assigned > 0 ? Math.round((data.resolved / data.assigned) * 100) : 0,
        }));

        // Categories
        const catMap = {};
        issues.forEach((i) => {
            const type = i.type || "Other";
            catMap[type] = (catMap[type] || 0) + 1;
        });
        const categories = Object.entries(catMap)
            .map(([name, count]) => ({ name, count }))
            .sort((a, b) => b.count - a.count);

        // SDG
        const sdgMap = {};
        issues.forEach((i) => {
            const sdg = i.sdg || "11";
            sdgMap[sdg] = (sdgMap[sdg] || 0) + 1;
        });

        // Weekly
        const now = Date.now();
        const weeklyData = Array.from({ length: 7 }, (_, i) => {
            const dayStart = now - (6 - i) * 86400000;
            const dayEnd = dayStart + 86400000;
            const count = issues.filter((issue) => {
                const ts = issue.createdAt?.toDate?.()
                    ? issue.createdAt.toDate().getTime()
                    : new Date(issue.createdAt).getTime();
                return ts >= dayStart && ts < dayEnd;
            }).length;
            const date = new Date(dayStart);
            return {
                label: date.toLocaleDateString("en-IN", { weekday: "short" }),
                count,
            };
        });

        return { total, fixed, critical, resRate, worstAreas, authorities, categories, sdgMap, weeklyData };
    }, [issues]);

    const maxWeekly = Math.max(...stats.weeklyData.map((d) => d.count), 1);

    const KPI_CARDS = [
        { label: "Total Issues", value: stats.total, icon: Target, color: "#FF4500", gradient: "linear-gradient(135deg, rgba(255,69,0,0.12), rgba(255,140,0,0.06))" },
        { label: "Fixed", value: stats.fixed, icon: CheckCircle2, color: "#00E096", gradient: "linear-gradient(135deg, rgba(0,224,150,0.12), rgba(0,201,219,0.06))" },
        { label: "Critical", value: stats.critical, icon: AlertTriangle, color: "#EF4444", gradient: "linear-gradient(135deg, rgba(239,68,68,0.12), rgba(239,68,68,0.06))" },
        { label: "Resolution", value: stats.resRate, suffix: "%", icon: TrendingUp, color: "#00D4FF", gradient: "linear-gradient(135deg, rgba(0,212,255,0.12), rgba(0,212,255,0.06))" },
    ];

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
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                }}>
                    <BarChart3 size={20} strokeWidth={1.5} />
                    GURUGRAM PULSE
                </h1>
            </div>

            <div style={{ padding: "16px 16px" }} className="stagger-children">
                {/* KPI Cards — Spotify Wrapped style */}
                <div style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 12,
                    marginBottom: 16,
                }}>
                    {KPI_CARDS.map(({ label, value, suffix, icon: Icon, color, gradient }, i) => (
                        <div
                            key={label}
                            className="card-enter"
                            style={{
                                animationDelay: `${i * 60}ms`,
                                background: gradient,
                                borderRadius: 20,
                                padding: 20,
                                position: "relative",
                                overflow: "hidden",
                            }}
                        >
                            {/* Background icon watermark */}
                            <div style={{
                                position: "absolute",
                                top: -8,
                                right: -8,
                                opacity: 0.06,
                            }}>
                                <Icon size={80} strokeWidth={1} />
                            </div>

                            <Icon size={20} color={color} strokeWidth={1.5} style={{ marginBottom: 12 }} />
                            <div style={{
                                fontFamily: "'Bebas Neue', sans-serif",
                                fontSize: 36,
                                letterSpacing: "0.04em",
                                color: "#EEF0F8",
                                lineHeight: 1,
                            }}>
                                <CountUpNumber value={value} suffix={suffix || ""} />
                            </div>
                            <p style={{
                                fontSize: 12,
                                color: "#5A6178",
                                fontWeight: 600,
                                marginTop: 4,
                            }}>
                                {label}
                            </p>
                        </div>
                    ))}
                </div>

                {/* City Fix Rate */}
                <div className="card-enter" style={{
                    animationDelay: "240ms",
                    background: "#131720",
                    borderRadius: 20,
                    padding: 20,
                    marginBottom: 16,
                }}>
                    <div style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: 12,
                    }}>
                        <span style={{ fontSize: 14, fontWeight: 700, color: "#EEF0F8" }}>
                            City Fix Rate
                        </span>
                        <span style={{
                            fontFamily: "'Bebas Neue', sans-serif",
                            fontSize: 24,
                            color: "#00E096",
                        }}>
                            <CountUpNumber value={stats.resRate} suffix="%" />
                        </span>
                    </div>
                    <ProgressBar value={stats.fixed} max={stats.total} color="#00E096" />
                </div>

                {/* Worst Areas — leaderboard rows slide in */}
                <div className="card-enter" style={{
                    animationDelay: "300ms",
                    background: "#131720",
                    borderRadius: 20,
                    padding: 20,
                    marginBottom: 16,
                }}>
                    <h3 style={{
                        fontFamily: "'Bebas Neue', sans-serif",
                        fontSize: 18,
                        letterSpacing: "0.06em",
                        color: "#EEF0F8",
                        marginBottom: 16,
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                    }}>
                        <Award size={16} color="#FF8C00" strokeWidth={2} />
                        HOTSPOT LEADERBOARD
                    </h3>
                    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                        {stats.worstAreas.length === 0 ? (
                            <p style={{ fontSize: 13, color: "#5A6178" }}>No data yet</p>
                        ) : (
                            stats.worstAreas.map((area, i) => (
                                <div
                                    key={area.name}
                                    className="animate-slide-in-right"
                                    style={{
                                        animationDelay: `${(i + 5) * 80}ms`,
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 12,
                                        padding: "12px 14px",
                                        borderRadius: 14,
                                        background: i === 0
                                            ? "rgba(255,69,0,0.06)"
                                            : "rgba(255,255,255,0.02)",
                                    }}
                                >
                                    <span style={{
                                        width: 30,
                                        height: 30,
                                        borderRadius: 10,
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        fontSize: 13,
                                        fontWeight: 800,
                                        color: i === 0 ? "#FF4500" : i === 1 ? "#FF8C00" : "#5A6178",
                                        background: i === 0
                                            ? "rgba(255,69,0,0.15)"
                                            : i === 1
                                                ? "rgba(255,140,0,0.1)"
                                                : "rgba(255,255,255,0.04)",
                                        flexShrink: 0,
                                    }}>
                                        {i + 1}
                                    </span>
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <div style={{
                                            display: "flex",
                                            justifyContent: "space-between",
                                            alignItems: "center",
                                            marginBottom: 6,
                                        }}>
                                            <span style={{
                                                fontSize: 14,
                                                fontWeight: 700,
                                                color: "#EEF0F8",
                                                overflow: "hidden",
                                                textOverflow: "ellipsis",
                                                whiteSpace: "nowrap",
                                            }}>
                                                {area.name}
                                            </span>
                                            <span style={{
                                                fontSize: 12,
                                                fontWeight: 600,
                                                color: "#5A6178",
                                                flexShrink: 0,
                                                marginLeft: 8,
                                            }}>
                                                {area.count} issues
                                            </span>
                                        </div>
                                        <ProgressBar
                                            value={area.fixRate}
                                            max={100}
                                            color={area.fixRate > 50 ? "#00E096" : "#F59E0B"}
                                        />
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Authority Scorecards */}
                <div className="card-enter" style={{
                    animationDelay: "360ms",
                    background: "#131720",
                    borderRadius: 20,
                    padding: 20,
                    marginBottom: 16,
                }}>
                    <h3 style={{
                        fontFamily: "'Bebas Neue', sans-serif",
                        fontSize: 18,
                        letterSpacing: "0.06em",
                        color: "#EEF0F8",
                        marginBottom: 16,
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                    }}>
                        <Building2 size={16} color="#00D4FF" strokeWidth={2} />
                        AUTHORITY SCORECARDS
                    </h3>
                    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                        {stats.authorities.length === 0 ? (
                            <p style={{ fontSize: 13, color: "#5A6178" }}>No data yet</p>
                        ) : (
                            stats.authorities.map((auth, i) => (
                                <div
                                    key={auth.name}
                                    className="animate-slide-in-right"
                                    style={{
                                        animationDelay: `${(i + 8) * 80}ms`,
                                        padding: "14px 16px",
                                        borderRadius: 14,
                                        background: "rgba(255,255,255,0.02)",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "space-between",
                                    }}
                                >
                                    <div>
                                        <p style={{ fontSize: 14, fontWeight: 700, color: "#EEF0F8" }}>
                                            {auth.name}
                                        </p>
                                        <p style={{ fontSize: 12, color: "#5A6178", marginTop: 3 }}>
                                            {auth.assigned} assigned · {auth.resolved} resolved
                                        </p>
                                    </div>
                                    <span style={{
                                        fontFamily: "'Bebas Neue', sans-serif",
                                        fontSize: 28,
                                        color: auth.rate > 60 ? "#00E096" : auth.rate > 30 ? "#F59E0B" : "#EF4444",
                                    }}>
                                        <CountUpNumber value={auth.rate} suffix="%" />
                                    </span>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Categories */}
                <div className="card-enter" style={{
                    animationDelay: "420ms",
                    background: "#131720",
                    borderRadius: 20,
                    padding: 20,
                    marginBottom: 16,
                }}>
                    <h3 style={{
                        fontFamily: "'Bebas Neue', sans-serif",
                        fontSize: 18,
                        letterSpacing: "0.06em",
                        color: "#EEF0F8",
                        marginBottom: 16,
                    }}>
                        ISSUE CATEGORIES
                    </h3>
                    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                        {stats.categories.map((cat) => (
                            <div key={cat.name}>
                                <div style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    fontSize: 13,
                                    marginBottom: 6,
                                }}>
                                    <span style={{ fontWeight: 700, color: "#EEF0F8" }}>{cat.name}</span>
                                    <span style={{ color: "#5A6178", fontWeight: 600 }}>{cat.count}</span>
                                </div>
                                <ProgressBar value={cat.count} max={stats.total} color="#FF4500" />
                            </div>
                        ))}
                    </div>
                </div>

                {/* Weekly Trend */}
                <div className="card-enter" style={{
                    animationDelay: "480ms",
                    background: "#131720",
                    borderRadius: 20,
                    padding: 20,
                    marginBottom: 16,
                }}>
                    <h3 style={{
                        fontFamily: "'Bebas Neue', sans-serif",
                        fontSize: 18,
                        letterSpacing: "0.06em",
                        color: "#EEF0F8",
                        marginBottom: 16,
                    }}>
                        WEEKLY TREND
                    </h3>
                    <div style={{
                        display: "flex",
                        alignItems: "flex-end",
                        justifyContent: "space-between",
                        gap: 8,
                        height: 120,
                    }}>
                        {stats.weeklyData.map((day, i) => (
                            <div key={i} style={{
                                flex: 1,
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "center",
                                gap: 4,
                                height: "100%",
                                justifyContent: "flex-end",
                            }}>
                                <span style={{
                                    fontSize: 10,
                                    fontWeight: 700,
                                    color: "#5A6178",
                                }}>
                                    {day.count}
                                </span>
                                <div style={{
                                    width: "100%",
                                    borderRadius: 6,
                                    background: "linear-gradient(180deg, #FF4500, rgba(255,69,0,0.3))",
                                    height: `${Math.max((day.count / maxWeekly) * 100, 8)}%`,
                                    transition: "height 1s cubic-bezier(0.16,1,0.3,1)",
                                    minHeight: 4,
                                }} />
                                <span style={{
                                    fontSize: 10,
                                    fontWeight: 600,
                                    color: "#5A6178",
                                }}>
                                    {day.label}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* SDG Impact */}
                <div className="card-enter" style={{
                    animationDelay: "540ms",
                    background: "#131720",
                    borderRadius: 20,
                    padding: 20,
                }}>
                    <h3 style={{
                        fontFamily: "'Bebas Neue', sans-serif",
                        fontSize: 18,
                        letterSpacing: "0.06em",
                        color: "#EEF0F8",
                        marginBottom: 16,
                    }}>
                        SDG IMPACT
                    </h3>
                    <div style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        gap: 10,
                    }}>
                        {Object.entries(SDG_MAP).map(([num, info]) => (
                            <div
                                key={num}
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 10,
                                    padding: "12px 14px",
                                    borderRadius: 14,
                                    background: "rgba(255,255,255,0.02)",
                                }}
                            >
                                <span style={{
                                    width: 32,
                                    height: 32,
                                    borderRadius: 8,
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    fontSize: 12,
                                    fontWeight: 800,
                                    color: "white",
                                    background: info.color,
                                    flexShrink: 0,
                                }}>
                                    {num}
                                </span>
                                <div style={{ minWidth: 0 }}>
                                    <p style={{
                                        fontSize: 12,
                                        fontWeight: 700,
                                        color: "#EEF0F8",
                                        overflow: "hidden",
                                        textOverflow: "ellipsis",
                                        whiteSpace: "nowrap",
                                    }}>
                                        {info.title}
                                    </p>
                                    <p style={{ fontSize: 11, color: "#5A6178" }}>
                                        {stats.sdgMap[num] || 0} issues
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
