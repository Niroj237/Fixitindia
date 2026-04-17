// Report Screen — Step 1: full screen camera with bottom category pills
// Step 2: AI loading, Step 3: result drawer, Step 4: confetti success
import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Camera, Image, ArrowLeft, X } from "lucide-react";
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

    const [step, setStep] = useState(1);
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

        const result = await analyzeImage(base64);
        setAiResult(result);
        setStep(3);
    };

    // Quick category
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

    // Submit
    const handleSubmit = async (details) => {
        if (!user) return;
        setSubmitting(true);

        try {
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

            if (photoFile) {
                const photoURL = await uploadIssuePhoto(photoFile, docRef.id);
                await updateDoc(doc(db, "issues", docRef.id), { photoURL });
            }

            const userRef = doc(db, "users", user.uid);
            await updateDoc(userRef, {
                reportsCount: increment(1),
            });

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
        <div style={{
            height: "100%",
            background: "#07080F",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
        }}>
            {/* Header */}
            <div className="glass-strong" style={{
                display: "flex",
                alignItems: "center",
                padding: "14px 16px",
                gap: 12,
                zIndex: 20,
            }}>
                <button
                    onClick={() => (step > 1 ? setStep(step - 1) : navigate(-1))}
                    style={{
                        width: 38,
                        height: 38,
                        borderRadius: 12,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "#8A8FA0",
                    }}
                >
                    {step === 1 ? (
                        <X size={22} strokeWidth={1.5} />
                    ) : (
                        <ArrowLeft size={22} strokeWidth={1.5} />
                    )}
                </button>

                <h1 style={{
                    fontFamily: "'Bebas Neue', sans-serif",
                    fontSize: 20,
                    letterSpacing: "0.06em",
                    color: "#EEF0F8",
                    flex: 1,
                }}>
                    {step === 1 ? "REPORT ISSUE" : step === 2 ? "AI ANALYZING" : "CONFIRM DETAILS"}
                </h1>

                {/* Step dots */}
                <div style={{ display: "flex", gap: 6 }}>
                    {[1, 2, 3].map((s) => (
                        <div
                            key={s}
                            style={{
                                width: s <= step ? 20 : 8,
                                height: 8,
                                borderRadius: 4,
                                background: s <= step
                                    ? "linear-gradient(135deg, #FF4500, #FF8C00)"
                                    : "rgba(42,46,61,0.8)",
                                transition: "all 0.4s ease",
                            }}
                        />
                    ))}
                </div>
            </div>

            {/* Content */}
            <div style={{ flex: 1, overflowY: "auto", paddingBottom: 90 }} className="no-scrollbar">
                <div style={{ padding: "20px 20px" }}>
                    {step === 1 && (
                        <div className="animate-fade-up">
                            {/* Full screen camera area */}
                            <div
                                onClick={() => fileInputRef.current?.click()}
                                style={{
                                    width: "100%",
                                    aspectRatio: "3/4",
                                    borderRadius: 24,
                                    background: "linear-gradient(180deg, #131720 0%, #0E1119 100%)",
                                    display: "flex",
                                    flexDirection: "column",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    gap: 20,
                                    cursor: "pointer",
                                    position: "relative",
                                    overflow: "hidden",
                                    marginBottom: 24,
                                }}
                            >
                                {/* Camera viewfinder corners */}
                                <div style={{
                                    position: "absolute",
                                    top: 20, left: 20,
                                    width: 32, height: 32,
                                    borderTop: "3px solid rgba(255,69,0,0.5)",
                                    borderLeft: "3px solid rgba(255,69,0,0.5)",
                                    borderRadius: "4px 0 0 0",
                                }} />
                                <div style={{
                                    position: "absolute",
                                    top: 20, right: 20,
                                    width: 32, height: 32,
                                    borderTop: "3px solid rgba(255,69,0,0.5)",
                                    borderRight: "3px solid rgba(255,69,0,0.5)",
                                    borderRadius: "0 4px 0 0",
                                }} />
                                <div style={{
                                    position: "absolute",
                                    bottom: 20, left: 20,
                                    width: 32, height: 32,
                                    borderBottom: "3px solid rgba(255,69,0,0.5)",
                                    borderLeft: "3px solid rgba(255,69,0,0.5)",
                                    borderRadius: "0 0 0 4px",
                                }} />
                                <div style={{
                                    position: "absolute",
                                    bottom: 20, right: 20,
                                    width: 32, height: 32,
                                    borderBottom: "3px solid rgba(255,69,0,0.5)",
                                    borderRight: "3px solid rgba(255,69,0,0.5)",
                                    borderRadius: "0 0 4px 0",
                                }} />

                                <div style={{
                                    width: 72,
                                    height: 72,
                                    borderRadius: "50%",
                                    background: "linear-gradient(135deg, #FF4500, #FF8C00)",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    boxShadow: "0 0 40px rgba(255,69,0,0.3)",
                                }}>
                                    <Camera size={32} color="white" strokeWidth={2} />
                                </div>

                                <div style={{ textAlign: "center" }}>
                                    <p style={{
                                        fontFamily: "'Bebas Neue', sans-serif",
                                        fontSize: 20,
                                        letterSpacing: "0.06em",
                                        color: "#EEF0F8",
                                        marginBottom: 4,
                                    }}>
                                        CAPTURE THE ISSUE
                                    </p>
                                    <p style={{ fontSize: 13, color: "#5A6178" }}>
                                        Take a photo or upload from gallery
                                    </p>
                                </div>

                                <div style={{ display: "flex", gap: 12 }}>
                                    <span className="gradient-primary" style={{
                                        padding: "10px 20px",
                                        borderRadius: 14,
                                        fontSize: 13,
                                        fontWeight: 800,
                                        color: "white",
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 6,
                                    }}>
                                        <Camera size={14} />
                                        Camera
                                    </span>
                                    <span style={{
                                        padding: "10px 20px",
                                        borderRadius: 14,
                                        fontSize: 13,
                                        fontWeight: 800,
                                        color: "#8A8FA0",
                                        background: "rgba(19,23,32,0.8)",
                                        border: "1px solid rgba(28,32,48,0.6)",
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 6,
                                    }}>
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
                                style={{ display: "none" }}
                            />

                            {/* Bottom category pills */}
                            <div style={{ marginBottom: 8 }}>
                                <p style={{
                                    fontSize: 13,
                                    fontWeight: 700,
                                    color: "#5A6178",
                                    marginBottom: 12,
                                    letterSpacing: "0.02em",
                                }}>
                                    Or select a category:
                                </p>
                                <div style={{
                                    display: "grid",
                                    gridTemplateColumns: "repeat(3, 1fr)",
                                    gap: 10,
                                }}>
                                    {ISSUE_CATEGORIES.filter((c) => c.id !== "other").map((cat) => (
                                        <button
                                            key={cat.id}
                                            onClick={() => handleQuickCategory(cat)}
                                            style={{
                                                background: "#131720",
                                                borderRadius: 16,
                                                padding: "16px 8px",
                                                display: "flex",
                                                flexDirection: "column",
                                                alignItems: "center",
                                                gap: 8,
                                                transition: "all 0.2s ease",
                                            }}
                                        >
                                            <span style={{ fontSize: 28 }}>{cat.emoji}</span>
                                            <span style={{
                                                fontSize: 11,
                                                fontWeight: 700,
                                                color: "#EEF0F8",
                                            }}>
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
        </div>
    );
}
