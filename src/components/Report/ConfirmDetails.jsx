// ConfirmDetails — AI result card with green glow, drawer-style slide up
import React, { useState, useMemo } from "react";
import {
    Building2,
    Phone,
    MapPin,
    FileText,
    ChevronDown,
    Sparkles,
    Zap,
} from "lucide-react";
import Badge from "../shared/Badge";
import { getAuthorityForSector, getAllSectorNames, getWardForSector } from "../../services/authorityMapper";
import { ISSUE_CATEGORIES, SDG_MAP } from "../../constants/sectors";

export default function ConfirmDetails({
    aiResult,
    photo,
    location,
    sector,
    onSectorChange,
    onSubmit,
    submitting,
}) {
    const [category, setCategory] = useState(aiResult?.category || "Other");
    const [description, setDescription] = useState(aiResult?.description || "");
    const [showComplaint, setShowComplaint] = useState(false);

    const authority = useMemo(() => getAuthorityForSector(sector), [sector]);
    const ward = useMemo(() => getWardForSector(sector), [sector]);
    const sectorList = useMemo(() => getAllSectorNames(), []);

    const sdgInfo = SDG_MAP[aiResult?.sdg] || SDG_MAP[11];

    const complaintLetter = `
To,
The Commissioner,
${authority.name}
${authority.zone}, Gurugram, Haryana

Subject: Complaint regarding ${category} at ${sector}, Ward ${ward || "N/A"}

Respected Sir/Madam,

I am writing to bring to your notice a civic issue of ${category.toLowerCase()} observed at ${sector}, Gurugram. ${description}

This issue poses a ${aiResult?.severity?.toLowerCase() || "moderate"} risk to public safety and requires immediate attention as per ${sdgInfo?.target || "SDG 11"}.

The current contractor assigned to this zone is ${authority.contractor}. I request immediate inspection and resolution.

Thanking you,
A Concerned Citizen
(Reported via FixIt India — Civic Reporting Platform)
  `.trim();

    const handleSubmit = () => {
        onSubmit({
            category,
            description,
            authority,
            ward,
            complaintLetter: showComplaint ? complaintLetter : null,
        });
    };

    const inputStyle = {
        width: "100%",
        background: "#131720",
        border: "none",
        borderRadius: 16,
        padding: "14px 16px",
        color: "#EEF0F8",
        fontSize: 14,
        fontFamily: "'Nunito', sans-serif",
    };

    const labelStyle = {
        fontSize: 12,
        fontWeight: 700,
        color: "#5A6178",
        marginBottom: 8,
        display: "block",
        letterSpacing: "0.04em",
        textTransform: "uppercase",
    };

    return (
        <div className="animate-fade-up" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {/* AI Detection Card — green glow */}
            <div style={{
                background: "rgba(0,224,150,0.04)",
                border: "1px solid rgba(0,224,150,0.12)",
                borderRadius: 20,
                padding: 20,
                boxShadow: "0 0 30px rgba(0,224,150,0.06)",
            }}>
                <div style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: 12,
                }}>
                    <span style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 5,
                        padding: "4px 10px",
                        borderRadius: 8,
                        fontSize: 11,
                        fontWeight: 800,
                        background: "rgba(0,224,150,0.12)",
                        color: "#00E096",
                        letterSpacing: "0.06em",
                    }}>
                        <Sparkles size={12} strokeWidth={2} />
                        AI DETECTED
                    </span>
                    <span style={{ fontSize: 12, color: "#5A6178", fontWeight: 600 }}>
                        {aiResult?.confidence || 0}% confidence
                    </span>
                </div>

                <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 14,
                    marginBottom: 12,
                }}>
                    <span style={{ fontSize: 36 }}>{aiResult?.emoji || "📋"}</span>
                    <div>
                        <h3 style={{
                            fontFamily: "'Bebas Neue', sans-serif",
                            fontSize: 22,
                            letterSpacing: "0.04em",
                            color: "#EEF0F8",
                        }}>
                            {aiResult?.category || "Issue Detected"}
                        </h3>
                        <p style={{ fontSize: 12, color: "#5A6178", marginTop: 2 }}>
                            {aiResult?.urgency}
                        </p>
                    </div>
                </div>

                <div style={{ display: "flex", gap: 8 }}>
                    <Badge type="severity" value={aiResult?.severity || "Medium"} />
                    <span style={{
                        padding: "4px 10px",
                        borderRadius: 8,
                        fontSize: 11,
                        fontWeight: 700,
                        background: "rgba(0,212,255,0.1)",
                        color: "#00D4FF",
                    }}>
                        SDG {aiResult?.sdg || "11"}
                    </span>
                </div>
            </div>

            {/* Preview Photo */}
            {photo && (
                <img
                    src={photo}
                    alt="Issue"
                    style={{
                        width: "100%",
                        aspectRatio: "16/9",
                        objectFit: "cover",
                        borderRadius: 20,
                    }}
                />
            )}

            {/* Category */}
            <div>
                <label style={labelStyle}>Category</label>
                <div style={{ position: "relative" }}>
                    <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        style={{
                            ...inputStyle,
                            appearance: "none",
                            paddingRight: 40,
                        }}
                    >
                        {ISSUE_CATEGORIES.map((cat) => (
                            <option key={cat.id} value={cat.label} style={{ background: "#131720" }}>
                                {cat.emoji} {cat.label}
                            </option>
                        ))}
                    </select>
                    <ChevronDown
                        size={16}
                        color="#5A6178"
                        strokeWidth={1.5}
                        style={{
                            position: "absolute",
                            right: 16,
                            top: "50%",
                            transform: "translateY(-50%)",
                            pointerEvents: "none",
                        }}
                    />
                </div>
            </div>

            {/* Description */}
            <div>
                <label style={labelStyle}>Description</label>
                <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={3}
                    placeholder="Describe the issue..."
                    style={{
                        ...inputStyle,
                        resize: "none",
                        lineHeight: 1.6,
                    }}
                />
            </div>

            {/* Location */}
            <div style={{
                background: "#131720",
                borderRadius: 16,
                padding: "14px 16px",
            }}>
                <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    marginBottom: 6,
                }}>
                    <MapPin size={14} color="#FF4500" strokeWidth={2} />
                    <span style={{ fontSize: 12, fontWeight: 700, color: "#5A6178" }}>
                        GPS LOCATION
                    </span>
                </div>
                <p style={{ fontSize: 14, color: "#EEF0F8", fontWeight: 600 }}>
                    {location?.lat?.toFixed(4)}, {location?.lng?.toFixed(4)}
                </p>
            </div>

            {/* Sector */}
            <div>
                <label style={labelStyle}>Sector / Area</label>
                <div style={{ position: "relative" }}>
                    <select
                        value={sector}
                        onChange={(e) => onSectorChange(e.target.value)}
                        style={{
                            ...inputStyle,
                            appearance: "none",
                            paddingRight: 40,
                        }}
                    >
                        {sectorList.map((s) => (
                            <option key={s} value={s} style={{ background: "#131720" }}>
                                {s}
                            </option>
                        ))}
                    </select>
                    <ChevronDown
                        size={16}
                        color="#5A6178"
                        strokeWidth={1.5}
                        style={{
                            position: "absolute",
                            right: 16,
                            top: "50%",
                            transform: "translateY(-50%)",
                            pointerEvents: "none",
                        }}
                    />
                </div>
            </div>

            {/* Authority Card */}
            <div style={{
                background: "rgba(0,212,255,0.04)",
                border: "1px solid rgba(0,212,255,0.1)",
                borderRadius: 20,
                padding: 20,
            }}>
                <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    marginBottom: 16,
                }}>
                    <Building2 size={16} color="#00D4FF" strokeWidth={1.5} />
                    <span style={{
                        fontFamily: "'Bebas Neue', sans-serif",
                        fontSize: 16,
                        letterSpacing: "0.06em",
                        color: "#EEF0F8",
                    }}>
                        ASSIGNED AUTHORITY
                    </span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {[
                        { label: "Body", value: authority.name },
                        { label: "Zone", value: authority.zone },
                        ward && { label: "Ward", value: `Ward ${ward}` },
                        { label: "Contractor", value: authority.contractor },
                    ].filter(Boolean).map(({ label, value }) => (
                        <div key={label} style={{
                            display: "flex",
                            justifyContent: "space-between",
                            fontSize: 13,
                        }}>
                            <span style={{ color: "#5A6178" }}>{label}</span>
                            <span style={{ color: "#EEF0F8", fontWeight: 700 }}>{value}</span>
                        </div>
                    ))}
                    <div style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        fontSize: 13,
                    }}>
                        <span style={{ color: "#5A6178" }}>Contact</span>
                        <a
                            href={`tel:${authority.contact}`}
                            style={{
                                color: "#00D4FF",
                                fontWeight: 700,
                                display: "flex",
                                alignItems: "center",
                                gap: 4,
                                textDecoration: "none",
                            }}
                        >
                            <Phone size={12} strokeWidth={2} />
                            {authority.contact}
                        </a>
                    </div>
                </div>
            </div>

            {/* Complaint Letter Toggle */}
            <button
                onClick={() => setShowComplaint(!showComplaint)}
                style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    background: "#131720",
                    borderRadius: 16,
                    padding: "14px 16px",
                }}
            >
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <FileText size={15} color="#F59E0B" strokeWidth={1.5} />
                    <span style={{ fontSize: 14, fontWeight: 700, color: "#EEF0F8" }}>
                        Complaint Letter
                    </span>
                </div>
                <ChevronDown
                    size={16}
                    color="#5A6178"
                    strokeWidth={1.5}
                    style={{
                        transition: "transform 0.3s ease",
                        transform: showComplaint ? "rotate(180deg)" : "rotate(0)",
                    }}
                />
            </button>

            {showComplaint && (
                <div style={{
                    background: "#131720",
                    borderRadius: 16,
                    padding: 20,
                    fontSize: 12,
                    color: "#8A8FA0",
                    whiteSpace: "pre-line",
                    lineHeight: 1.7,
                }}>
                    {complaintLetter}
                </div>
            )}

            {/* Submit Button — NO "Submit" text, uses "Report Now" */}
            <button
                onClick={handleSubmit}
                disabled={submitting}
                className="gradient-primary"
                style={{
                    width: "100%",
                    padding: "16px",
                    borderRadius: 18,
                    fontSize: 16,
                    fontWeight: 800,
                    color: "white",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                    letterSpacing: "0.02em",
                    opacity: submitting ? 0.5 : 1,
                    boxShadow: "0 0 24px rgba(255,69,0,0.3)",
                    transition: "all 0.2s ease",
                }}
            >
                {submitting ? (
                    <div className="animate-spin-slow" style={{
                        width: 20,
                        height: 20,
                        border: "2px solid rgba(255,255,255,0.3)",
                        borderTop: "2px solid white",
                        borderRadius: "50%",
                    }} />
                ) : (
                    <>
                        <Zap size={18} strokeWidth={2.5} />
                        Report Now
                    </>
                )}
            </button>
        </div>
    );
}
