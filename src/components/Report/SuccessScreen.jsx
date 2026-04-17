// SuccessScreen — full screen confetti + "YOUR REPORT IS LIVE"
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, ArrowRight } from "lucide-react";

// CSS Confetti particles
function ConfettiParticles() {
    const colors = ["#FF4500", "#FF8C00", "#FF3B5C", "#00E096", "#00D4FF", "#F59E0B", "#A855F7", "#FFD700"];
    const pieces = Array.from({ length: 50 }, (_, i) => ({
        id: i,
        left: `${Math.random() * 100}%`,
        color: colors[i % colors.length],
        delay: `${Math.random() * 2}s`,
        duration: `${2 + Math.random() * 3}s`,
        size: 6 + Math.random() * 8,
        rotation: Math.random() * 360,
        shape: Math.random() > 0.5 ? "50%" : "2px",
    }));

    return (
        <div className="confetti-container">
            {pieces.map((p) => (
                <div
                    key={p.id}
                    className="confetti-piece"
                    style={{
                        left: p.left,
                        width: p.size,
                        height: p.size,
                        background: p.color,
                        borderRadius: p.shape,
                        animationDelay: p.delay,
                        animationDuration: p.duration,
                        transform: `rotate(${p.rotation}deg)`,
                    }}
                />
            ))}
        </div>
    );
}

export default function SuccessScreen({ authorityBody }) {
    const navigate = useNavigate();
    const [showContent, setShowContent] = useState(false);

    useEffect(() => {
        setTimeout(() => setShowContent(true), 300);
    }, []);

    return (
        <div style={{
            height: "100%",
            background: "#07080F",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
            overflow: "hidden",
            padding: 24,
        }}>
            <ConfettiParticles />

            {showContent && (
                <div style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    textAlign: "center",
                    animation: "successScale 0.6s cubic-bezier(0.34,1.56,0.64,1) forwards",
                    zIndex: 10,
                }}>
                    {/* Success icon with green glow */}
                    <div style={{
                        width: 96,
                        height: 96,
                        borderRadius: "50%",
                        background: "rgba(0,224,150,0.1)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        marginBottom: 32,
                        boxShadow: "0 0 40px rgba(0,224,150,0.2), 0 0 80px rgba(0,224,150,0.1)",
                        animation: "pulseGlow 2s ease-in-out infinite",
                    }}>
                        <CheckCircle2 size={48} color="#00E096" strokeWidth={2} />
                    </div>

                    <h1 style={{
                        fontFamily: "'Bebas Neue', sans-serif",
                        fontSize: 36,
                        letterSpacing: "0.08em",
                        color: "#EEF0F8",
                        marginBottom: 12,
                        lineHeight: 1.1,
                    }}>
                        YOUR REPORT IS LIVE
                    </h1>

                    <p style={{
                        fontSize: 15,
                        color: "#8A8FA0",
                        maxWidth: 300,
                        lineHeight: 1.6,
                        marginBottom: 12,
                    }}>
                        Your issue has been submitted and is now visible to the community.
                    </p>

                    {authorityBody && (
                        <div style={{
                            padding: "10px 20px",
                            borderRadius: 12,
                            background: "rgba(0,224,150,0.08)",
                            border: "1px solid rgba(0,224,150,0.15)",
                            marginBottom: 40,
                        }}>
                            <span style={{ fontSize: 13, color: "#00E096", fontWeight: 700 }}>
                                ⚡ Assigned to {authorityBody}
                            </span>
                        </div>
                    )}

                    <button
                        onClick={() => navigate("/feed")}
                        className="gradient-primary"
                        style={{
                            padding: "14px 32px",
                            borderRadius: 16,
                            fontSize: 15,
                            fontWeight: 800,
                            color: "white",
                            display: "flex",
                            alignItems: "center",
                            gap: 8,
                            letterSpacing: "0.02em",
                        }}
                    >
                        View in Feed
                        <ArrowRight size={18} strokeWidth={2.5} />
                    </button>

                    <button
                        onClick={() => navigate("/report")}
                        style={{
                            marginTop: 16,
                            padding: "12px 24px",
                            borderRadius: 14,
                            fontSize: 14,
                            fontWeight: 700,
                            color: "#5A6178",
                        }}
                    >
                        Report Another Issue
                    </button>
                </div>
            )}
        </div>
    );
}
