// Report Screen — 4-step wizard: Capture → AI Analysis → Confirm → Success
import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
    Camera,
    Upload,
    ArrowLeft,
    Image,
} from "lucide-react";
import AIAnalysis from "./AIAnalysis";
import ConfirmDetails from "./ConfirmDetails";
import SuccessScreen from "./SuccessScreen";
import { analyzeImage } from "../../services/claude";
import { fileToBase64 } from "../../services/storage";
import { useLocation as useGeoLocation } from "../../hooks/useLocation";
import { ISSUE_CATEGORIES } from "../../constants/sectors";
import {
    collection,
    addDoc,
    serverTimestamp,
    doc,
    updateDoc,
    increment,
} from "firebase/firestore";
import { db } from "../../services/firebase";
import { uploadIssuePhoto } from "../../services/storage";

export default function Report({ user }) {
    const navigate = useNavigate();
    const fileInputRef = useRef(null);
    const { location, sector, setSectorManually } = useGeoLocation();

    const [step, setStep] = useState(1); // 1=capture, 2=analyzing, 3=confirm, 4=success
    const [photo, setPhoto] = useState(null);
    const [photoFile, setPhotoFile] = useState(null);
    const [aiResult, setAiResult] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [authorityBody, setAuthorityBody] = useState("MCG");

    // Handle file selection
    const handleFileSelect = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setPhotoFile(file);

        const base64 = await fileToBase64(file);
        setPhoto(base64);
        setStep(2);

        // Start AI analysis
        const result = await analyzeImage(base64);
        setAiResult(result);
        setStep(3);
    };

    // Handle category quick-select
    const handleQuickCategory = (category) => {
        setAiResult({
            category: category.label,
            emoji: category.emoji,
            severity: "Medium",
            description: `${category.label} issue reported manually.`,
            urgency: "This civic issue requires attention from the responsible authority.",
            sdg: "11",
            confidence: 100,
        });
        setStep(3);
    };

    // Submit report to Firestore
    const handleSubmit = async (details) => {
        if (!user) return;
        setSubmitting(true);

        try {
            // Create issue document
            const issueData = {
                type: details.category,
                emoji: aiResult?.emoji || "📋",
                description: details.description,
                severity: aiResult?.severity || "Medium",
                status: "Reported",
                photoURL: "",
                location: {
                    lat: location?.lat || 28.4595,
                    lng: location?.lng || 77.0266,
                    sector: sector,
                    ward: String(details.ward || ""),
                    fullAddress: `${sector}, Gurugram, Haryana`,
                },
                authority: {
                    name: details.authority.name,
                    body: details.authority.body,
                    contractor: details.authority.contractor,
                    contact: details.authority.contact,
                    zone: details.authority.zone,
                },
                sdg: aiResult?.sdg || "11",
                upvotes: 0,
                upvotedBy: [],
                reporter: {
                    uid: user.uid,
                    name: user.displayName || "Anonymous",
                    photoURL: user.photoURL || "",
                },
                aiAnalysis: {
                    category: aiResult?.category || details.category,
                    confidence: aiResult?.confidence || 0,
                    urgency: aiResult?.urgency || "",
                },
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
                statusHistory: [
                    {
                        status: "Reported",
                        timestamp: new Date().toISOString(),
                        note: "Issue reported by citizen",
                    },
                ],
                complaintLetter: details.complaintLetter || null,
            };

            const docRef = await addDoc(collection(db, "issues"), issueData);

            // Upload photo if exists
            if (photoFile) {
                const photoURL = await uploadIssuePhoto(photoFile, docRef.id);
                await updateDoc(doc(db, "issues", docRef.id), { photoURL });
            }

            // Increment user's reportsCount
            const userRef = doc(db, "users", user.uid);
            await updateDoc(userRef, {
                reportsCount: increment(1),
            });

            // Check if user should be verified (5+ reports)
            // This will be handled by the profile component

            setAuthorityBody(details.authority.body);
            setStep(4);
        } catch (error) {
            console.error("Submit error:", error);
            alert("Failed to submit report. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    if (step === 4) {
        return <SuccessScreen authorityBody={authorityBody} />;
    }

    return (
        <div className="h-full overflow-y-auto pb-24">
            {/* Header */}
            <div className="sticky top-0 z-30 bg-bg/95 backdrop-blur-xl border-b border-border px-4 py-3 flex items-center gap-3">
                <button
                    onClick={() => (step > 1 ? setStep(step - 1) : navigate(-1))}
                    className="text-muted hover:text-text transition-colors"
                >
                    <ArrowLeft size={22} />
                </button>
                <h1 className="text-xl font-heading text-primary tracking-widest">
                    {step === 1
                        ? "REPORT ISSUE"
                        : step === 2
                            ? "AI ANALYZING"
                            : "CONFIRM DETAILS"
                    }
                </h1>
                <div className="ml-auto flex gap-1">
                    {[1, 2, 3].map((s) => (
                        <div
                            key={s}
                            className={`w-8 h-1 rounded-full transition-all ${s <= step ? "bg-primary" : "bg-border"
                                }`}
                        />
                    ))}
                </div>
            </div>

            <div className="px-4 py-6">
                {step === 1 && (
                    <div className="animate-fade-up">
                        {/* Camera Upload */}
                        <div
                            onClick={() => fileInputRef.current?.click()}
                            className="w-full aspect-video bg-card border-2 border-dashed border-border rounded-2xl flex flex-col items-center justify-center gap-4 cursor-pointer hover:border-primary/40 transition-all mb-6"
                        >
                            <div className="w-20 h-20 bg-primary/15 rounded-3xl flex items-center justify-center">
                                <Camera size={40} className="text-primary" />
                            </div>
                            <div className="text-center">
                                <p className="text-text font-semibold">
                                    Take Photo or Upload
                                </p>
                                <p className="text-muted text-xs mt-1">
                                    Capture the civic issue clearly
                                </p>
                            </div>
                            <div className="flex gap-3">
                                <span className="px-4 py-2 bg-primary text-white text-sm font-bold rounded-xl flex items-center gap-1.5">
                                    <Camera size={14} />
                                    Camera
                                </span>
                                <span className="px-4 py-2 bg-card border border-border text-text text-sm font-bold rounded-xl flex items-center gap-1.5">
                                    <Image size={14} />
                                    Gallery
                                </span>
                            </div>
                        </div>

                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            capture="environment"
                            onChange={handleFileSelect}
                            className="hidden"
                        />

                        {/* Quick Category Grid */}
                        <div className="mb-3">
                            <p className="text-sm font-semibold text-muted mb-3">
                                Or select a category manually:
                            </p>
                            <div className="grid grid-cols-3 gap-3">
                                {ISSUE_CATEGORIES.filter((c) => c.id !== "other").map((cat) => (
                                    <button
                                        key={cat.id}
                                        onClick={() => handleQuickCategory(cat)}
                                        className="bg-card border border-border rounded-2xl p-4 flex flex-col items-center gap-2 hover:border-primary/30 transition-all active:scale-95"
                                    >
                                        <span className="text-2xl">{cat.emoji}</span>
                                        <span className="text-xs font-semibold text-text">
                                            {cat.label}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {step === 2 && <AIAnalysis photo={photo} analyzing={true} />}

                {step === 3 && (
                    <ConfirmDetails
                        aiResult={aiResult}
                        photo={photo}
                        location={location}
                        sector={sector}
                        onSectorChange={setSectorManually}
                        onSubmit={handleSubmit}
                        submitting={submitting}
                    />
                )}
            </div>
        </div>
    );
}
