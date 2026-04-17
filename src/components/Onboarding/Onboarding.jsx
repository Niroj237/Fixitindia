// Onboarding — calm, minimal slides with clean CTA
import React, { useState } from "react";
import { Camera, Brain, Building2, Users, ArrowRight } from "lucide-react";

const slides = [
    {
        icon: Camera,
        title: "Fix your city",
        subtitle: "Spot a civic problem? Capture it.",
        description:
            "Potholes, garbage, broken streetlights — report it in seconds and make your voice heard.",
    },
    {
        icon: Brain,
        title: "AI does the work",
        subtitle: "Smart detection, instant analysis.",
        description:
            "Our AI identifies the issue type, severity, and drafts a complaint. You focus on reporting.",
    },
    {
        icon: Building2,
        title: "Authority tagged",
        subtitle: "The right department gets notified.",
        description:
            "Based on your GPS location, we auto-identify and publicly tag the responsible authority.",
    },
    {
        icon: Users,
        title: "Community power",
        subtitle: "Upvotes create public pressure.",
        description:
            "When citizens unite, authorities can't ignore it. Together, we fix India.",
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
        <div className="fixed inset-0 bg-bg z-50 flex flex-col items-center justify-between px-8 py-12">
            {/* Skip */}
            <div className="w-full flex justify-end">
                <button
                    onClick={handleComplete}
                    className="text-muted text-sm font-medium hover:text-text transition-colors px-3 py-1 rounded-lg"
                >
                    Skip
                </button>
            </div>

            {/* Content */}
            <div className="flex-1 flex flex-col items-center justify-center animate-fade-up" key={current}>
                <div className="w-24 h-24 rounded-3xl bg-primary/8 flex items-center justify-center mb-10">
                    <Icon size={44} className="text-primary" strokeWidth={1.5} />
                </div>

                <h1 className="text-3xl font-bold font-heading text-text text-center mb-3">
                    {slide.title}
                </h1>

                <p className="text-text/80 text-base font-medium text-center mb-3">
                    {slide.subtitle}
                </p>

                <p className="text-muted text-center text-sm max-w-xs leading-relaxed">
                    {slide.description}
                </p>
            </div>

            {/* Bottom Controls */}
            <div className="w-full max-w-sm flex flex-col items-center gap-8">
                {/* Dots */}
                <div className="flex gap-2">
                    {slides.map((_, i) => (
                        <button
                            key={i}
                            onClick={() => setCurrent(i)}
                            className={`h-2 rounded-full transition-all duration-500 ${
                                i === current
                                    ? "w-8 bg-primary"
                                    : "w-2 bg-subtle"
                            }`}
                        />
                    ))}
                </div>

                {/* CTA */}
                <button
                    onClick={handleNext}
                    className="w-full py-4 gradient-primary text-white font-semibold text-base rounded-2xl flex items-center justify-center gap-2 transition-all active:scale-[0.97] shadow-glow-primary"
                >
                    {current === slides.length - 1 ? "Get Started" : "Continue"}
                    <ArrowRight size={18} strokeWidth={2} />
                </button>
            </div>
        </div>
    );
}
