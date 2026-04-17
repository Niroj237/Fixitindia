// useImpact — computes impact score and earned achievement badges
import { useMemo } from "react";
import { Flag, Eye, Zap, Wrench, Shield, Compass } from "lucide-react";

const BADGES = [
    {
        id: "first-step",
        label: "First Step",
        icon: Flag,
        condition: (p) => (p.reportsCount || 0) >= 1,
        color: "rgba(255, 122, 0, 0.12)",
        textColor: "#FF9A40",
        borderColor: "rgba(255, 122, 0, 0.2)",
    },
    {
        id: "verified",
        label: "Verified Citizen",
        icon: Shield,
        condition: (p) => (p.reportsCount || 0) >= 5,
        color: "rgba(126, 200, 227, 0.12)",
        textColor: "#7EC8E3",
        borderColor: "rgba(126, 200, 227, 0.2)",
    },
    {
        id: "watchdog",
        label: "Watchdog",
        icon: Eye,
        condition: (p) => (p.reportsCount || 0) >= 10,
        color: "rgba(107, 163, 214, 0.12)",
        textColor: "#6BA3D6",
        borderColor: "rgba(107, 163, 214, 0.2)",
    },
    {
        id: "trailblazer",
        label: "Trailblazer",
        icon: Compass,
        condition: (p) => (p.reportsCount || 0) >= 25,
        color: "rgba(240, 240, 242, 0.08)",
        textColor: "#9E9EA8",
        borderColor: "rgba(240, 240, 242, 0.12)",
    },
    {
        id: "catalyst",
        label: "Catalyst",
        icon: Zap,
        condition: (p) => (p.upvotesReceived || 0) >= 100,
        color: "rgba(125, 211, 192, 0.12)",
        textColor: "#7DD3C0",
        borderColor: "rgba(125, 211, 192, 0.2)",
    },
    {
        id: "fixer",
        label: "Fixer",
        icon: Wrench,
        condition: (p) => (p.fixedCount || 0) >= 5,
        color: "rgba(92, 184, 133, 0.12)",
        textColor: "#5CB885",
        borderColor: "rgba(92, 184, 133, 0.2)",
    },
];

const MILESTONES = [100, 250, 500, 1000, 2500, 5000];

export function useImpact(profile = {}, fixedCount = 0) {
    return useMemo(() => {
        const reports = profile.reportsCount || 0;
        const upvotesReceived = profile.upvotesReceived || 0;
        const fixes = fixedCount;

        // Impact score formula
        const score = (reports * 10) + (upvotesReceived * 2) + (fixes * 25);

        // Find next milestone
        const nextMilestone = MILESTONES.find((m) => m > score) || MILESTONES[MILESTONES.length - 1];
        const prevMilestone = MILESTONES[MILESTONES.indexOf(nextMilestone) - 1] || 0;
        const progress = nextMilestone > prevMilestone
            ? Math.min(((score - prevMilestone) / (nextMilestone - prevMilestone)) * 100, 100)
            : 100;

        // Compute earned badges (only show earned ones)
        const profileWithFixes = { ...profile, fixedCount: fixes };
        const badges = BADGES.filter((b) => b.condition(profileWithFixes));

        // Highest badge for display on cards
        const highestBadge = badges.length > 0 ? badges[badges.length - 1] : null;

        return { score, nextMilestone, progress, badges, highestBadge };
    }, [profile, fixedCount]);
}

export { BADGES };
