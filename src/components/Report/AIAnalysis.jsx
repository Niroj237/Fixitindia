// AI Analysis — loading state with blur overlay and pulsing animation
import React from "react";
import { Brain, Sparkles } from "lucide-react";

export default function AIAnalysis({ photo, analyzing }) {
    return (
        <div className="flex flex-col items-center justify-center py-8">
            {/* Photo with blur overlay */}
            <div className="relative w-full max-w-sm rounded-2xl overflow-hidden mb-8">
                <img
                    src={photo}
                    alt="Uploaded"
                    className={`w-full aspect-video object-cover transition-all duration-500 ${analyzing ? "blur-sm scale-105" : ""
                        }`}
                />
                {analyzing && (
                    <div className="absolute inset-0 bg-bg/60 backdrop-blur-sm flex flex-col items-center justify-center">
                        <div className="w-20 h-20 bg-accent/15 rounded-3xl flex items-center justify-center mb-4 animate-pulse">
                            <Brain size={42} className="text-accent" />
                        </div>
                        <div className="flex items-center gap-2">
                            <Sparkles size={16} className="text-accent" />
                            <span className="text-accent font-bold text-lg">
                                CivicAI Analyzing
                            </span>
                            <div className="flex gap-1 ml-1">
                                <span
                                    className="w-1.5 h-1.5 bg-accent rounded-full animate-pulse-dot"
                                    style={{ animationDelay: "0s" }}
                                />
                                <span
                                    className="w-1.5 h-1.5 bg-accent rounded-full animate-pulse-dot"
                                    style={{ animationDelay: "0.2s" }}
                                />
                                <span
                                    className="w-1.5 h-1.5 bg-accent rounded-full animate-pulse-dot"
                                    style={{ animationDelay: "0.4s" }}
                                />
                            </div>
                        </div>
                        <p className="text-muted text-xs mt-2">
                            Detecting issue type, severity, and authority...
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
