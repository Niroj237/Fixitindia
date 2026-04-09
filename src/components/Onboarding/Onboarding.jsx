// Onboarding Screen — 4 animated slides, dot indicators, skip, Get Started CTA
import React, { useState } from "react";
import { Camera, Brain, Building2, Users, ChevronRight } from "lucide-react";

const slides = [
    {
        icon: Camera,
        title: "Spot It. Shoot It.",
        subtitle: "See a civic problem? Just take a photo.",
        description:
            "Potholes, garbage dumps, broken streetlights, open drains — capture it in seconds and let the world see what your city looks like.",
        color: "text-primary",
        bg: "bg-primary/10",
    },
    {
        icon: Brain,
        title: "AI Does the Work",
        subtitle: "CivicAI auto-detects the issue.",
        description:
            "Our AI instantly identifies the problem type, severity level, and even drafts a complaint letter. You focus on reporting — we handle the rest.",
        color: "text-accent",
        bg: "bg-accent/10",
    },
    {
        icon: Building2,
        title: "Authority Tagged",
        subtitle: "The right department gets called out.",
        description:
            "MCG, GMDA, HSVP, or NHAI — based on your GPS location, we auto-identify and publicly tag the responsible authority. No hiding.",
        color: "text-warning",
        bg: "bg-warning/10",
    },
    {
        icon: Users,
        title: "Community Power",
        subtitle: "Upvotes create public pressure.",
        description:
            "Every upvote amplifies the urgency. When 100+ citizens demand action, authorities can't ignore it. Together, we fix India.",
        color: "text-success",
        bg: "bg-success/10",
    },
];

export default function Onboarding({ onComplete }) {
    const [current, setCurrent] = useState(0);

    const handleNext = () => {
        if (current < slides.length - 1) {
            setCurrent(current + 1);
        } else {
            handleComplete();
        }
    };

    const handleComplete = () => {
        localStorage.setItem("fixitindia_onboarded", "true");
        onComplete();
    };

    const slide = slides[current];
    const Icon = slide.icon;

    return (
        <div className="fixed inset-0 bg-bg z-50 flex flex-col items-center justify-between px-6 py-10">
            {/* Skip button */}
            <div className="w-full flex justify-end">
                <button
                    onClick={handleComplete}
                    className="text-muted text-sm font-medium hover:text-text transition-colors"
                >
                    Skip →
                </button>
            </div>

            {/* Icon + Content */}
            <div className="flex-1 flex flex-col items-center justify-center animate-fade-up" key={current}>
                <div
                    className={`w-28 h-28 rounded-3xl ${slide.bg} flex items-center justify-center mb-8`}
                >
                    <Icon size={56} className={slide.color} strokeWidth={1.5} />
                </div>

                <h1
                    className={`text-4xl md:text-5xl font-heading ${slide.color} text-center mb-3 tracking-wider`}
                >
                    {slide.title}
                </h1>

                <p className="text-text text-lg font-semibold text-center mb-3">
                    {slide.subtitle}
                </p>

                <p className="text-muted text-center text-sm max-w-sm leading-relaxed">
                    {slide.description}
                </p>
            </div>

            {/* Bottom Controls */}
            <div className="w-full max-w-sm flex flex-col items-center gap-6">
                {/* Dot Indicators */}
                <div className="flex gap-2">
                    {slides.map((_, i) => (
                        <button
                            key={i}
                            onClick={() => setCurrent(i)}
                            className={`h-2 rounded-full transition-all duration-300 ${i === current
                                    ? `w-8 ${i === 0
                                        ? "bg-primary"
                                        : i === 1
                                            ? "bg-accent"
                                            : i === 2
                                                ? "bg-warning"
                                                : "bg-success"
                                    }`
                                    : "w-2 bg-border"
                                }`}
                        />
                    ))}
                </div>

                {/* CTA Button */}
                <button
                    onClick={handleNext}
                    className="w-full py-4 bg-primary text-white font-bold text-lg rounded-2xl flex items-center justify-center gap-2 hover:bg-primary/90 transition-all active:scale-95"
                >
                    {current === slides.length - 1 ? "Get Started" : "Next"}
                    <ChevronRight size={20} />
                </button>
            </div>
        </div>
    );
}
