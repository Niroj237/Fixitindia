// Real-time Firestore listener for issues — with filtering and pagination
// Supports demo mode with sample data when Firebase is not configured
import { useState, useEffect, useCallback } from "react";
import {
    collection,
    query,
    orderBy,
    limit,
    startAfter,
    onSnapshot,
    where,
    getDocs,
} from "firebase/firestore";
import { db, isDemoMode } from "../services/firebase";

const PAGE_SIZE = 10;

// Sample demo issues for when Firebase is not configured
const DEMO_ISSUES = [
    {
        id: "demo-1",
        type: "Pothole",
        emoji: "🕳️",
        description: "Large pothole on main road near Sector 29 market. Multiple vehicles have been damaged. The crater is approximately 2 feet wide and growing after recent rains.",
        severity: "Critical",
        status: "Reported",
        photoURL: "",
        location: { lat: 28.4580, lng: 77.0620, sector: "Sector 29", ward: "14", fullAddress: "Sector 29, Gurugram, Haryana" },
        authority: { name: "Municipal Corporation Gurugram", body: "MCG", contractor: "Haryana Urban Dev Corp", contact: "0124-2320015", zone: "Zone 3" },
        sdg: "9",
        upvotes: 142,
        upvotedBy: ["user1", "user2", "user3"],
        reporter: { uid: "demo-reporter-1", name: "Priya Sharma", photoURL: "https://ui-avatars.com/api/?name=Priya+Sharma&background=FF4500&color=fff" },
        aiAnalysis: { category: "Pothole", confidence: 94, urgency: "Immediate risk to public safety. Vehicles and pedestrians are in danger." },
        createdAt: { toDate: () => new Date(Date.now() - 7200000) },
        updatedAt: { toDate: () => new Date(Date.now() - 7200000) },
        statusHistory: [{ status: "Reported", timestamp: new Date(Date.now() - 7200000).toISOString(), note: "Issue reported by citizen" }],
    },
    {
        id: "demo-2",
        type: "Garbage Dump",
        emoji: "🗑️",
        description: "Overflowing garbage dump near DLF Phase 2 park entrance. Waste has been accumulating for over a week. Strong odor and flies causing health concerns for nearby residents.",
        severity: "High",
        status: "Acknowledged",
        photoURL: "",
        location: { lat: 28.4750, lng: 77.0970, sector: "DLF Phase 2", ward: "", fullAddress: "DLF Phase 2, Gurugram, Haryana" },
        authority: { name: "Haryana Shahari Vikas Pradhikaran", body: "HSVP", contractor: "L&T Construction Ltd", contact: "0124-2366000", zone: "Zone A" },
        sdg: "3",
        upvotes: 89,
        upvotedBy: ["user1"],
        reporter: { uid: "demo-reporter-2", name: "Rahul Verma", photoURL: "https://ui-avatars.com/api/?name=Rahul+Verma&background=00D4FF&color=fff" },
        aiAnalysis: { category: "Garbage Dump", confidence: 97, urgency: "Health hazard. Immediate waste collection and sanitation required." },
        createdAt: { toDate: () => new Date(Date.now() - 86400000) },
        updatedAt: { toDate: () => new Date(Date.now() - 43200000) },
        statusHistory: [
            { status: "Reported", timestamp: new Date(Date.now() - 86400000).toISOString(), note: "Issue reported by citizen" },
            { status: "Acknowledged", timestamp: new Date(Date.now() - 43200000).toISOString(), note: "HSVP acknowledged the complaint" },
        ],
    },
    {
        id: "demo-3",
        type: "Broken Streetlight",
        emoji: "💡",
        description: "Three consecutive streetlights non-functional on Golf Course Road. Area is completely dark after 7 PM, creating safety concerns for pedestrians and commuters.",
        severity: "High",
        status: "In Progress",
        photoURL: "",
        location: { lat: 28.4452, lng: 77.0650, sector: "Golf Course Road", ward: "", fullAddress: "Golf Course Road, Gurugram, Haryana" },
        authority: { name: "Gurugram Metro Dev. Authority", body: "GMDA", contractor: "Afcons Infrastructure", contact: "0124-2335010", zone: "Zone 2" },
        sdg: "11",
        upvotes: 67,
        upvotedBy: [],
        reporter: { uid: "demo-reporter-3", name: "Anjali Gupta", photoURL: "https://ui-avatars.com/api/?name=Anjali+Gupta&background=10B981&color=fff" },
        aiAnalysis: { category: "Broken Streetlight", confidence: 91, urgency: "Public safety risk. Dark roads lead to accidents and crime." },
        createdAt: { toDate: () => new Date(Date.now() - 259200000) },
        updatedAt: { toDate: () => new Date(Date.now() - 86400000) },
        statusHistory: [
            { status: "Reported", timestamp: new Date(Date.now() - 259200000).toISOString(), note: "Issue reported" },
            { status: "Acknowledged", timestamp: new Date(Date.now() - 172800000).toISOString(), note: "GMDA acknowledged" },
            { status: "In Progress", timestamp: new Date(Date.now() - 86400000).toISOString(), note: "Contractor dispatched" },
        ],
    },
    {
        id: "demo-4",
        type: "Open Drain",
        emoji: "🌊",
        description: "Open drain cover missing on Sector 15 main road near school zone. Children walk past this area daily. Stagnant water and mosquito breeding observed.",
        severity: "Critical",
        status: "Reported",
        photoURL: "",
        location: { lat: 28.4720, lng: 77.0450, sector: "Sector 15", ward: "8", fullAddress: "Sector 15, Gurugram, Haryana" },
        authority: { name: "Municipal Corporation Gurugram", body: "MCG", contractor: "NCC Urban Infrastructure", contact: "0124-2320008", zone: "Zone 2" },
        sdg: "6",
        upvotes: 203,
        upvotedBy: ["user1", "user2", "user3", "user4", "user5"],
        reporter: { uid: "demo-reporter-4", name: "Vikram Singh", photoURL: "https://ui-avatars.com/api/?name=Vikram+Singh&background=F59E0B&color=fff" },
        aiAnalysis: { category: "Open Drain", confidence: 88, urgency: "Extreme danger near school. Children at risk of falling in." },
        createdAt: { toDate: () => new Date(Date.now() - 3600000) },
        updatedAt: { toDate: () => new Date(Date.now() - 3600000) },
        statusHistory: [{ status: "Reported", timestamp: new Date(Date.now() - 3600000).toISOString(), note: "Issue reported by citizen" }],
    },
    {
        id: "demo-5",
        type: "Damaged Road",
        emoji: "🚧",
        description: "Severely damaged road surface on NH-48 service lane near Udyog Vihar. Deep cracks and broken asphalt causing frequent accidents. Heavy vehicles have worsened the condition.",
        severity: "High",
        status: "Reported",
        photoURL: "",
        location: { lat: 28.4983, lng: 77.0886, sector: "Udyog Vihar", ward: "", fullAddress: "Udyog Vihar, Gurugram, Haryana" },
        authority: { name: "Gurugram Metro Dev. Authority", body: "GMDA", contractor: "G R Infraprojects Ltd", contact: "0124-2335000", zone: "Zone 1" },
        sdg: "9",
        upvotes: 56,
        upvotedBy: [],
        reporter: { uid: "demo-reporter-5", name: "Neha Kapoor", photoURL: "https://ui-avatars.com/api/?name=Neha+Kapoor&background=3B82F6&color=fff" },
        aiAnalysis: { category: "Damaged Road", confidence: 92, urgency: "Accident-prone area. Road repair urgently needed for commuter safety." },
        createdAt: { toDate: () => new Date(Date.now() - 172800000) },
        updatedAt: { toDate: () => new Date(Date.now() - 172800000) },
        statusHistory: [{ status: "Reported", timestamp: new Date(Date.now() - 172800000).toISOString(), note: "Issue reported by citizen" }],
    },
    {
        id: "demo-6",
        type: "Waterlogging",
        emoji: "🌧️",
        description: "Chronic waterlogging at Sector 40 underpass after every rainfall. Water level reaches up to 2 feet, making the road impassable. Drainage system appears completely blocked.",
        severity: "Medium",
        status: "Fixed",
        photoURL: "",
        location: { lat: 28.4310, lng: 77.0400, sector: "Sector 40", ward: "18", fullAddress: "Sector 40, Gurugram, Haryana" },
        authority: { name: "Municipal Corporation Gurugram", body: "MCG", contractor: "DHBVN Contractor Division", contact: "0124-2320022", zone: "Zone 4" },
        sdg: "11",
        upvotes: 34,
        upvotedBy: ["user1"],
        reporter: { uid: "demo-reporter-6", name: "Amit Joshi", photoURL: "https://ui-avatars.com/api/?name=Amit+Joshi&background=8B5CF6&color=fff" },
        aiAnalysis: { category: "Waterlogging", confidence: 96, urgency: "Traffic disruption and vehicle damage risk." },
        createdAt: { toDate: () => new Date(Date.now() - 604800000) },
        updatedAt: { toDate: () => new Date(Date.now() - 172800000) },
        statusHistory: [
            { status: "Reported", timestamp: new Date(Date.now() - 604800000).toISOString(), note: "Issue reported" },
            { status: "Acknowledged", timestamp: new Date(Date.now() - 518400000).toISOString(), note: "MCG acknowledged" },
            { status: "In Progress", timestamp: new Date(Date.now() - 345600000).toISOString(), note: "Drain cleaning started" },
            { status: "Fixed", timestamp: new Date(Date.now() - 172800000).toISOString(), note: "Drainage cleared and road restored" },
        ],
    },
];

export function useIssues(filter = "all", userUid = null, userLocation = null) {
    const [issues, setIssues] = useState(isDemoMode ? DEMO_ISSUES : []);
    const [loading, setLoading] = useState(!isDemoMode);
    const [lastDoc, setLastDoc] = useState(null);
    const [hasMore, setHasMore] = useState(false);
    const [refreshing, setRefreshing] = useState(false);

    // Build the Firestore query based on filter
    const buildQuery = useCallback(
        (startAfterDoc = null) => {
            if (!db) return null;
            const issuesRef = collection(db, "issues");
            const constraints = [];

            if (filter === "critical") {
                constraints.push(where("severity", "==", "Critical"));
            } else if (filter === "myreports" && userUid) {
                constraints.push(where("reporter.uid", "==", userUid));
            }

            constraints.push(orderBy("upvotes", "desc"));
            constraints.push(limit(PAGE_SIZE));

            if (startAfterDoc) {
                constraints.push(startAfter(startAfterDoc));
            }

            return query(issuesRef, ...constraints);
        },
        [filter, userUid]
    );

    // Initial load + real-time listener
    useEffect(() => {
        if (isDemoMode) {
            // Apply filters on demo data
            let filtered = [...DEMO_ISSUES];
            if (filter === "critical") {
                filtered = filtered.filter((i) => i.severity === "Critical");
            } else if (filter === "myreports" && userUid) {
                filtered = filtered.filter((i) => i.reporter.uid === userUid);
            }
            setIssues(filtered);
            setLoading(false);
            return;
        }

        const q = buildQuery();
        if (!q) {
            setLoading(false);
            return;
        }

        setLoading(true);
        setIssues([]);
        setLastDoc(null);
        setHasMore(true);

        const unsubscribe = onSnapshot(
            q,
            (snapshot) => {
                const docs = snapshot.docs.map((doc) => ({
                    id: doc.id,
                    ...doc.data(),
                }));
                setIssues(docs);
                setLastDoc(snapshot.docs[snapshot.docs.length - 1] || null);
                setHasMore(snapshot.docs.length === PAGE_SIZE);
                setLoading(false);
                setRefreshing(false);
            },
            (error) => {
                console.error("Firestore listener error:", error);
                setLoading(false);
                setRefreshing(false);
            }
        );

        return () => unsubscribe();
    }, [buildQuery, filter, userUid, isDemoMode]);

    // Load more (pagination)
    const loadMore = useCallback(async () => {
        if (isDemoMode || !hasMore || !lastDoc || loading) return;

        try {
            const q = buildQuery(lastDoc);
            if (!q) return;
            const snapshot = await getDocs(q);
            const newDocs = snapshot.docs.map((doc) => ({
                id: doc.id,
                ...doc.data(),
            }));
            setIssues((prev) => [...prev, ...newDocs]);
            setLastDoc(snapshot.docs[snapshot.docs.length - 1] || null);
            setHasMore(snapshot.docs.length === PAGE_SIZE);
        } catch (error) {
            console.error("Load more error:", error);
        }
    }, [hasMore, lastDoc, loading, buildQuery, isDemoMode]);

    // Refresh
    const refresh = useCallback(() => {
        if (isDemoMode) {
            setRefreshing(true);
            setTimeout(() => setRefreshing(false), 500);
            return;
        }
        setRefreshing(true);
        setIssues([]);
        setLastDoc(null);
        setHasMore(true);
    }, [isDemoMode]);

    // Filter "Near Me" locally (within ~5km radius)
    const filteredIssues =
        filter === "nearme" && userLocation
            ? issues.filter((issue) => {
                if (!issue.location?.lat || !issue.location?.lng) return false;
                const dist = getDistanceKm(
                    userLocation.lat,
                    userLocation.lng,
                    issue.location.lat,
                    issue.location.lng
                );
                return dist <= 5;
            })
            : issues;

    return {
        issues: filteredIssues,
        loading,
        hasMore,
        loadMore,
        refresh,
        refreshing,
    };
}

// Haversine distance in km
function getDistanceKm(lat1, lng1, lat2, lng2) {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLng = ((lng2 - lng1) * Math.PI) / 180;
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
