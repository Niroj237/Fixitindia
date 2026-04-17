// Floating Action Button — gradient with soft shadow
import React from "react";
import { useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";

export default function FAB() {
    const navigate = useNavigate();

    return (
        <button
            onClick={() => navigate("/report")}
            className="fixed bottom-[84px] right-5 z-50 w-14 h-14 gradient-primary rounded-2xl flex items-center justify-center shadow-glow-primary transition-all duration-300 hover:scale-105 active:scale-95"
            aria-label="Report an issue"
        >
            <Plus size={26} className="text-white" strokeWidth={2.5} />
        </button>
    );
}
