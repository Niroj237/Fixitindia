// Stats Dashboard — KPIs, leaderboard, authority table, category breakdown, SDG impact, weekly trend
import React, { useMemo } from "react";
import {
    BarChart3,
    TrendingUp,
    AlertTriangle,
    CheckCircle2,
    Building2,
    Target,
} from "lucide-react";
import { SDG_MAP } from "../../constants/sectors";

function ProgressBar({ value, max, color = "bg-primary" }) {
    const pct = max > 0 ? Math.round((value / max) * 100) : 0;
    return (
        <div className="w-full h-2 bg-surface rounded-full overflow-hidden">
            <div
                className={`h-full rounded-full transition-all duration-700 ${color}`}
                style={{ width: `${pct}%` }}
            />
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

        // Authority breakdown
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

        // Category breakdown
        const catMap = {};
        issues.forEach((i) => {
            const type = i.type || "Other";
            catMap[type] = (catMap[type] || 0) + 1;
        });
        const categories = Object.entries(catMap)
            .map(([name, count]) => ({ name, count }))
            .sort((a, b) => b.count - a.count);

        // SDG breakdown
        const sdgMap = {};
        issues.forEach((i) => {
            const sdg = i.sdg || "11";
            sdgMap[sdg] = (sdgMap[sdg] || 0) + 1;
        });

        // Weekly trend (last 7 days)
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

    return (
        <div className="h-full overflow-y-auto pb-24">
            {/* Header */}
            <div className="sticky top-0 z-30 bg-bg/95 backdrop-blur-xl border-b border-border px-4 py-3">
                <h1 className="text-2xl font-heading text-primary tracking-widest flex items-center gap-2">
                    <BarChart3 size={22} />
                    DASHBOARD
                </h1>
            </div>

            <div className="px-4 py-4 space-y-5">
                {/* KPI Cards */}
                <div className="grid grid-cols-2 gap-3">
                    {[
                        { label: "Total Issues", value: stats.total, icon: Target, color: "text-primary" },
                        { label: "Fixed", value: stats.fixed, icon: CheckCircle2, color: "text-success" },
                        { label: "Critical", value: stats.critical, icon: AlertTriangle, color: "text-critical" },
                        { label: "Resolution", value: `${stats.resRate}%`, icon: TrendingUp, color: "text-accent" },
                    ].map(({ label, value, icon: Icon, color }) => (
                        <div
                            key={label}
                            className="bg-card border border-border rounded-2xl p-4 card-enter"
                        >
                            <Icon size={20} className={`${color} mb-2`} />
                            <p className="text-2xl font-heading tracking-wide text-text">
                                {value}
                            </p>
                            <p className="text-xs text-muted">{label}</p>
                        </div>
                    ))}
                </div>

                {/* Fix Rate Progress */}
                <div className="bg-card border border-border rounded-2xl p-4">
                    <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-semibold text-text">
                            City Fix Rate
                        </span>
                        <span className="text-sm font-bold text-success">
                            {stats.resRate}%
                        </span>
                    </div>
                    <ProgressBar value={stats.fixed} max={stats.total} color="bg-success" />
                </div>

                {/* Worst Areas Leaderboard */}
                <div className="bg-card border border-border rounded-2xl p-4">
                    <h3 className="text-sm font-heading tracking-wide text-primary mb-3">
                        WORST AREAS
                    </h3>
                    <div className="space-y-3">
                        {stats.worstAreas.length === 0 ? (
                            <p className="text-xs text-muted">No data yet</p>
                        ) : (
                            stats.worstAreas.map((area, i) => (
                                <div key={area.name} className="flex items-center gap-3">
                                    <span
                                        className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${i === 0
                                                ? "bg-critical/20 text-critical"
                                                : i === 1
                                                    ? "bg-high/20 text-high"
                                                    : "bg-card text-muted border border-border"
                                            }`}
                                    >
                                        {i + 1}
                                    </span>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between items-center mb-1">
                                            <span className="text-sm font-semibold text-text truncate">
                                                {area.name}
                                            </span>
                                            <span className="text-xs text-muted ml-2">
                                                {area.count} issues
                                            </span>
                                        </div>
                                        <ProgressBar
                                            value={area.fixRate}
                                            max={100}
                                            color={area.fixRate > 50 ? "bg-success" : "bg-warning"}
                                        />
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Authority Accountability */}
                <div className="bg-card border border-border rounded-2xl p-4">
                    <h3 className="text-sm font-heading tracking-wide text-primary mb-3 flex items-center gap-2">
                        <Building2 size={14} />
                        AUTHORITY ACCOUNTABILITY
                    </h3>
                    <div className="space-y-3">
                        {stats.authorities.length === 0 ? (
                            <p className="text-xs text-muted">No data yet</p>
                        ) : (
                            stats.authorities.map((auth) => (
                                <div
                                    key={auth.name}
                                    className="bg-surface rounded-xl p-3 flex items-center justify-between"
                                >
                                    <div>
                                        <p className="text-sm font-bold text-text">{auth.name}</p>
                                        <p className="text-xs text-muted">
                                            {auth.assigned} assigned · {auth.resolved} resolved
                                        </p>
                                    </div>
                                    <span
                                        className={`text-lg font-heading ${auth.rate > 60 ? "text-success" : auth.rate > 30 ? "text-warning" : "text-critical"
                                            }`}
                                    >
                                        {auth.rate}%
                                    </span>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Category Breakdown */}
                <div className="bg-card border border-border rounded-2xl p-4">
                    <h3 className="text-sm font-heading tracking-wide text-primary mb-3">
                        ISSUE CATEGORIES
                    </h3>
                    <div className="space-y-2">
                        {stats.categories.map((cat) => (
                            <div key={cat.name}>
                                <div className="flex justify-between text-xs mb-1">
                                    <span className="text-text font-semibold">{cat.name}</span>
                                    <span className="text-muted">{cat.count}</span>
                                </div>
                                <ProgressBar value={cat.count} max={stats.total} color="bg-primary" />
                            </div>
                        ))}
                    </div>
                </div>

                {/* SDG Impact */}
                <div className="bg-card border border-border rounded-2xl p-4">
                    <h3 className="text-sm font-heading tracking-wide text-primary mb-3">
                        SDG IMPACT
                    </h3>
                    <div className="grid grid-cols-2 gap-2">
                        {Object.entries(SDG_MAP).map(([num, info]) => (
                            <div
                                key={num}
                                className="bg-surface rounded-xl p-3 flex items-center gap-2"
                            >
                                <span
                                    className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-white"
                                    style={{ backgroundColor: info.color }}
                                >
                                    {num}
                                </span>
                                <div>
                                    <p className="text-xs font-semibold text-text truncate max-w-[100px]">
                                        {info.title}
                                    </p>
                                    <p className="text-xs text-muted">
                                        {stats.sdgMap[num] || 0} issues
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Weekly Trend */}
                <div className="bg-card border border-border rounded-2xl p-4">
                    <h3 className="text-sm font-heading tracking-wide text-primary mb-3">
                        WEEKLY TREND
                    </h3>
                    <div className="flex items-end justify-between gap-2 h-32">
                        {stats.weeklyData.map((day, i) => (
                            <div key={i} className="flex-1 flex flex-col items-center gap-1">
                                <span className="text-[10px] text-muted font-semibold">
                                    {day.count}
                                </span>
                                <div
                                    className="w-full bg-primary/80 rounded-t-lg transition-all duration-500"
                                    style={{
                                        height: `${Math.max((day.count / maxWeekly) * 100, 4)}%`,
                                    }}
                                />
                                <span className="text-[10px] text-muted">{day.label}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
