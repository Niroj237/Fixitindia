// ConfirmDetails — AI results card, editable fields, authority auto-assign, complaint letter
import React, { useState, useMemo } from "react";
import {
    Building2,
    Phone,
    MapPin,
    FileText,
    ChevronDown,
    Sparkles,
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

    return (
        <div className="space-y-4 px-1">
            {/* AI Detection Card */}
            <div className="bg-card border-2 border-success/30 rounded-2xl p-4">
                <div className="flex items-center justify-between mb-3">
                    <Badge type="ai" />
                    <span className="text-xs text-muted">
                        {aiResult?.confidence || 0}% confidence
                    </span>
                </div>

                <div className="flex items-center gap-3 mb-2">
                    <span className="text-3xl">{aiResult?.emoji || "📋"}</span>
                    <div>
                        <h3 className="font-heading text-xl tracking-wide text-text">
                            {aiResult?.category || "Issue Detected"}
                        </h3>
                        <p className="text-xs text-muted">{aiResult?.urgency}</p>
                    </div>
                </div>

                <div className="flex gap-2 mt-2">
                    <Badge type="severity" value={aiResult?.severity || "Medium"} />
                    <Badge type="sdg" value={aiResult?.sdg || "11"} />
                </div>
            </div>

            {/* Preview Photo */}
            {photo && (
                <img
                    src={photo}
                    alt="Issue"
                    className="w-full aspect-video object-cover rounded-2xl border border-border"
                />
            )}

            {/* Editable Category */}
            <div>
                <label className="text-xs font-semibold text-muted mb-1 block">
                    Category
                </label>
                <div className="relative">
                    <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full bg-card border border-border rounded-xl px-4 py-3 text-text appearance-none text-sm focus:outline-none focus:border-primary/50"
                    >
                        {ISSUE_CATEGORIES.map((cat) => (
                            <option key={cat.id} value={cat.label}>
                                {cat.emoji} {cat.label}
                            </option>
                        ))}
                    </select>
                    <ChevronDown
                        size={16}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none"
                    />
                </div>
            </div>

            {/* Editable Description */}
            <div>
                <label className="text-xs font-semibold text-muted mb-1 block">
                    Description
                </label>
                <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={3}
                    className="w-full bg-card border border-border rounded-xl px-4 py-3 text-text text-sm resize-none focus:outline-none focus:border-primary/50"
                    placeholder="Describe the issue..."
                />
            </div>

            {/* Location (read-only with map pin) */}
            <div className="bg-card border border-border rounded-xl px-4 py-3">
                <div className="flex items-center gap-2 mb-2">
                    <MapPin size={14} className="text-primary" />
                    <span className="text-xs font-semibold text-muted">
                        GPS Location (auto-detected)
                    </span>
                </div>
                <p className="text-sm text-text">
                    {location?.lat?.toFixed(4)}, {location?.lng?.toFixed(4)}
                </p>
            </div>

            {/* Sector Override */}
            <div>
                <label className="text-xs font-semibold text-muted mb-1 block">
                    Sector / Area
                </label>
                <div className="relative">
                    <select
                        value={sector}
                        onChange={(e) => onSectorChange(e.target.value)}
                        className="w-full bg-card border border-border rounded-xl px-4 py-3 text-text appearance-none text-sm focus:outline-none focus:border-primary/50"
                    >
                        {sectorList.map((s) => (
                            <option key={s} value={s}>
                                {s}
                            </option>
                        ))}
                    </select>
                    <ChevronDown
                        size={16}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none"
                    />
                </div>
            </div>

            {/* Authority Card */}
            <div className="bg-surface border border-border rounded-2xl p-4">
                <div className="flex items-center gap-2 mb-3">
                    <Building2 size={16} className="text-accent" />
                    <span className="text-sm font-bold text-text">
                        Assigned Authority
                    </span>
                </div>
                <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                        <span className="text-muted">Body</span>
                        <span className="text-text font-semibold">{authority.name}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-muted">Zone</span>
                        <span className="text-text">{authority.zone}</span>
                    </div>
                    {ward && (
                        <div className="flex justify-between">
                            <span className="text-muted">Ward</span>
                            <span className="text-text">Ward {ward}</span>
                        </div>
                    )}
                    <div className="flex justify-between">
                        <span className="text-muted">Contractor</span>
                        <span className="text-text">{authority.contractor}</span>
                    </div>
                    <div className="flex justify-between items-center">
                        <span className="text-muted">Contact</span>
                        <a href={`tel:${authority.contact}`} className="text-accent flex items-center gap-1">
                            <Phone size={12} />
                            {authority.contact}
                        </a>
                    </div>
                </div>
            </div>

            {/* Complaint Letter Toggle */}
            <button
                onClick={() => setShowComplaint(!showComplaint)}
                className="w-full flex items-center justify-between bg-card border border-border rounded-xl px-4 py-3"
            >
                <div className="flex items-center gap-2">
                    <FileText size={16} className="text-warning" />
                    <span className="text-sm font-semibold text-text">
                        Generate Complaint Letter
                    </span>
                </div>
                <ChevronDown
                    size={16}
                    className={`text-muted transition-transform ${showComplaint ? "rotate-180" : ""}`}
                />
            </button>

            {showComplaint && (
                <div className="bg-card border border-border rounded-xl p-4 text-xs text-muted whitespace-pre-line leading-relaxed">
                    {complaintLetter}
                </div>
            )}

            {/* Submit Button */}
            <button
                onClick={handleSubmit}
                disabled={submitting}
                className="w-full py-4 bg-primary text-white font-bold text-lg rounded-2xl flex items-center justify-center gap-2 hover:bg-primary/90 transition-all active:scale-95 disabled:opacity-50"
            >
                {submitting ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin-slow" />
                ) : (
                    <>
                        <Sparkles size={18} />
                        Submit Report
                    </>
                )}
            </button>
        </div>
    );
}
