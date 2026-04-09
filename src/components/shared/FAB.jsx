// Floating Action Button — camera icon with glow animation
import React from "react";
import { useNavigate } from "react-router-dom";
import { Camera } from "lucide-react";

export default function FAB() {
    const navigate = useNavigate();

    return (
        <button
            onClick={() => navigate("/report")}
            className="fixed bottom-20 right-5 z-50 w-14 h-14 bg-primary rounded-full flex items-center justify-center shadow-lg animate-pulse-glow transition-transform duration-200 active:scale-90 hover:scale-110"
            aria-label="Report an issue"
        >
            <Camera size={24} className="text-white" strokeWidth={2.5} />
        </button>
    );
}
