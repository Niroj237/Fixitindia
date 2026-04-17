// AIAnalysis — photo blurs, 3 steps reveal with animated checkmarks
import React, { useState, useEffect } from "react";
import { Search, AlertTriangle, Building2, CheckCircle2 } from "lucide-react";

const STEPS = [
    { icon: Search, label: "Detecting Issue Type", sublabel: "Analyzing image content..." },
    { icon: AlertTriangle, label: "Assessing Severity", sublabel: "Evaluating urgency level..." },
    { icon: Building2, label: "Mapping Authority", sublabel: "Finding responsible department..." },
];

export default function AIAnalysis({ photo, analyzing }) {
    const [completedSteps, setCompletedSteps] = useState([]);

    useEffect(() => {
        if (!analyzing) return;
        const timers = STEPS.map((_, i) =>
            setTimeout(() => {
                setCompletedSteps((prev) => [...prev, i]);
            }, (i + 1) * 1100)
        );
        return () => timers.forEach(clearTimeout);
    }, [analyzing]);

    return (
        <div className="animate-fade-up" style={{ position: "relative" }}>
            {/* Blurred photo background */}
            {photo && (
                <div style={{
                    position: "relative",
                    borderRadius: 20,
                    overflow: "hidden",
                    marginBottom: 32,
                }}>
                    <img
                        src={photo}
                        alt="Analyzing"
                        style={{
                            width: "100%",
                            aspectRatio: "4/3",
                            objectFit: "cover",
                            filter: "blur(8px) brightness(0.4)",
                            transform: "scale(1.05)",
                        }}
                    />
                    {/* Scanning overlay */}
                    <div style={{
                        position: "absolute",
                        inset: 0,
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 16,
                    }}>
                        <div className="animate-spin-slow" style={{
                            width: 56,
                            height: 56,
                            borderRadius: "50%",
                            border: "3px solid rgba(255,69,0,0.15)",
                            borderTop: "3px solid #FF4500",
                        }} />
                        <span style={{
                            fontFamily: "'Bebas Neue', sans-serif",
                            fontSize: 20,
                            letterSpacing: "0.08em",
                            color: "white",
                        }}>
                            AI ANALYZING
                        </span>
                    </div>
                </div>
            )}

            {/* Steps — spring reveal one by one */}
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {STEPS.map((step, i) => {
                    const isComplete = completedSteps.includes(i);
                    const isActive = !isComplete && completedSteps.length === i;
                    const StepIcon = step.icon;

                    return (
                        <div
                            key={i}
                            className="ai-step"
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 16,
                                padding: "16px 18px",
                                borderRadius: 16,
                                background: isComplete
                                    ? "rgba(0,224,150,0.06)"
                                    : isActive
                                        ? "rgba(255,69,0,0.06)"
                                        : "#131720",
                                border: isComplete
                                    ? "1px solid rgba(0,224,150,0.15)"
                                    : isActive
                                        ? "1px solid rgba(255,69,0,0.15)"
                                        : "1px solid rgba(28,32,48,0.3)",
                                transition: "all 0.5s ease",
                            }}
                        >
                            <div style={{
                                width: 44,
                                height: 44,
                                borderRadius: 14,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                background: isComplete
                                    ? "rgba(0,224,150,0.12)"
                                    : isActive
                                        ? "rgba(255,69,0,0.12)"
                                        : "rgba(255,255,255,0.04)",
                                flexShrink: 0,
                                transition: "all 0.4s ease",
                            }}>
                                {isComplete ? (
                                    <CheckCircle2
                                        size={22}
                                        color="#00E096"
                                        strokeWidth={2.5}
                                        style={{
                                            animation: "scaleInSpring 0.4s cubic-bezier(0.34,1.56,0.64,1) forwards",
                                        }}
                                    />
                                ) : isActive ? (
                                    <div className="animate-spin-slow" style={{
                                        width: 22,
                                        height: 22,
                                        border: "2px solid rgba(255,69,0,0.2)",
                                        borderTop: "2px solid #FF4500",
                                        borderRadius: "50%",
                                    }} />
                                ) : (
                                    <StepIcon size={20} color="#5A6178" strokeWidth={1.5} />
                                )}
                            </div>

                            <div>
                                <p style={{
                                    fontSize: 15,
                                    fontWeight: 700,
                                    color: isComplete ? "#00E096" : isActive ? "#FF8C00" : "#5A6178",
                                    transition: "color 0.4s ease",
                                }}>
                                    {step.label}
                                </p>
                                <p style={{
                                    fontSize: 12,
                                    color: "#5A6178",
                                    marginTop: 2,
                                }}>
                                    {isComplete ? "Complete ✓" : step.sublabel}
                                </p>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
