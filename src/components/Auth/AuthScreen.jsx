// Auth Screen — premium Google Sign-In
import React from "react";
import { MapPin } from "lucide-react";

export default function AuthScreen({ onSignIn, loading }) {
    return (
        <div className="fixed inset-0 bg-bg z-40 flex flex-col items-center justify-center px-8">
            {/* Logo + Title */}
            <div className="mb-12 animate-fade-up">
                <div className="w-20 h-20 rounded-3xl bg-primary/10 flex items-center justify-center mb-8 mx-auto shadow-glow-primary">
                    <MapPin size={40} className="text-primary" strokeWidth={1.5} />
                </div>
                <h1 className="text-4xl font-bold font-heading text-text text-center tracking-tight">
                    FixIt India
                </h1>
                <p className="text-muted text-center mt-3 text-sm leading-relaxed max-w-xs mx-auto">
                    Report civic issues. Hold authorities accountable.<br />
                    Built for Gurugram.
                </p>
            </div>

            {/* SDG Tags */}
            <div
                className="flex flex-wrap justify-center gap-2 mb-12 animate-fade-up"
                style={{ animationDelay: "0.15s" }}
            >
                {[
                    { num: 3, label: "Health" },
                    { num: 9, label: "Infrastructure" },
                    { num: 11, label: "Cities" },
                    { num: 16, label: "Justice" },
                ].map((sdg) => (
                    <span
                        key={sdg.num}
                        className="text-[11px] font-medium px-3 py-1 rounded-full bg-subtle/50 text-muted border border-border"
                    >
                        SDG {sdg.num} · {sdg.label}
                    </span>
                ))}
            </div>

            {/* Google Sign-In */}
            <button
                onClick={onSignIn}
                disabled={loading}
                className="w-full max-w-sm py-4 bg-text text-bg font-semibold text-base rounded-2xl flex items-center justify-center gap-3 hover:bg-text/90 transition-all active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed shadow-soft animate-fade-up"
                style={{ animationDelay: "0.3s" }}
            >
                {loading ? (
                    <div className="w-5 h-5 border-2 border-bg/30 border-t-bg rounded-full animate-spin-slow" />
                ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24">
                        <path
                            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                            fill="#4285F4"
                        />
                        <path
                            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                            fill="#34A853"
                        />
                        <path
                            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                            fill="#FBBC05"
                        />
                        <path
                            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                            fill="#EA4335"
                        />
                    </svg>
                )}
                {loading ? "Signing in..." : "Continue with Google"}
            </button>

            {/* Footer */}
            <p
                className="mt-10 text-muted/50 text-xs text-center animate-fade-up"
                style={{ animationDelay: "0.5s" }}
            >
                Aligned with UN Sustainable Development Goals
            </p>
        </div>
    );
}
