// StoriesRow — circular avatars with colored gradient rings at top of feed
import React from "react";
import { Plus } from "lucide-react";

// Mock top reporters for stories
const STORIES = [
    { id: "add", name: "Report", isAdd: true },
    { id: "1", name: "Rhea M.", initials: "RM", color: "#FF3B5C" },
    { id: "2", name: "Arjun K.", initials: "AK", color: "#00D4FF" },
    { id: "3", name: "Sneha V.", initials: "SV", color: "#00E096" },
    { id: "4", name: "Naman K.", initials: "NK", color: "#FF8C00" },
    { id: "5", name: "Priya S.", initials: "PS", color: "#A855F7" },
    { id: "6", name: "Rahul D.", initials: "RD", color: "#FF4500" },
    { id: "7", name: "Kavya T.", initials: "KT", color: "#F59E0B" },
];

export default function StoriesRow({ onReport }) {
    return (
        <div
            className="no-scrollbar"
            style={{
                display: "flex",
                gap: 14,
                padding: "12px 20px 6px",
                overflowX: "auto",
            }}
        >
            {STORIES.map((story) => (
                <div
                    key={story.id}
                    onClick={story.isAdd ? onReport : undefined}
                    style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: 6,
                        minWidth: 64,
                        cursor: story.isAdd ? "pointer" : "default",
                    }}
                >
                    {story.isAdd ? (
                        /* Add story / Report button */
                        <div style={{
                            width: 58,
                            height: 58,
                            borderRadius: "50%",
                            border: "2px dashed rgba(255,69,0,0.5)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            background: "rgba(255,69,0,0.08)",
                            transition: "all 0.25s ease",
                        }}>
                            <Plus size={22} color="#FF4500" strokeWidth={2.5} />
                        </div>
                    ) : (
                        /* Story avatar with gradient ring */
                        <div className="story-ring" style={{ width: 60, height: 60 }}>
                            <div style={{
                                width: "100%",
                                height: "100%",
                                borderRadius: "50%",
                                background: "#131720",
                                padding: 2,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                            }}>
                                <div style={{
                                    width: "100%",
                                    height: "100%",
                                    borderRadius: "50%",
                                    background: `linear-gradient(135deg, ${story.color}, ${story.color}88)`,
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    fontSize: 16,
                                    fontWeight: 800,
                                    color: "white",
                                    letterSpacing: "0.02em",
                                }}>
                                    {story.initials}
                                </div>
                            </div>
                        </div>
                    )}
                    <span style={{
                        fontSize: 11,
                        fontWeight: 600,
                        color: story.isAdd ? "#FF4500" : "#8A8FA0",
                        textAlign: "center",
                        maxWidth: 60,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                    }}>
                        {story.name}
                    </span>
                </div>
            ))}
        </div>
    );
}
