// Success Screen — animated checkmark, share button, auto-redirect
import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Share2, Check } from "lucide-react";

export default function SuccessScreen({ authorityBody = "MCG" }) {
    const navigate = useNavigate();

    useEffect(() => {
        const timer = setTimeout(() => navigate("/feed"), 3000);
        return () => clearTimeout(timer);
    }, [navigate]);

    const handleShare = () => {
        const text = `I just reported a civic issue in Gurugram on FixIt India! 🇮🇳 Help create accountability — download now.`;
        if (navigator.share) {
            navigator.share({ title: "FixIt India", text, url: window.location.origin });
        } else {
            navigator.clipboard.writeText(text);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen px-6 animate-fade-up">
            {/* Animated Checkmark */}
            <div className="relative mb-8">
                <div className="w-28 h-28 bg-success/15 rounded-full flex items-center justify-center" style={{ animation: 'scale-in 0.5s ease-out' }}>
                    <div className="w-20 h-20 bg-success/25 rounded-full flex items-center justify-center">
                        <Check size={44} className="text-success" strokeWidth={3} />
                    </div>
                </div>
                {/* Glow ring */}
                <div className="absolute inset-0 w-28 h-28 rounded-full border-2 border-success/20 animate-ping" />
            </div>

            <h1 className="text-3xl font-heading text-success tracking-widest mb-2">
                REPORT LIVE!
            </h1>
            <p className="text-muted text-center text-sm mb-8">
                {authorityBody} has been notified. Your report is now visible to the
                community.
            </p>

            {/* Share Button */}
            <button
                onClick={handleShare}
                className="flex items-center gap-2 px-6 py-3 bg-card border border-border rounded-2xl text-text font-semibold hover:border-accent/30 transition-all"
            >
                <Share2 size={18} className="text-accent" />
                Share Report
            </button>

            {/* Auto redirect */}
            <p className="text-muted text-xs mt-8">
                Redirecting to feed in 3 seconds...
            </p>
        </div>
    );
}
