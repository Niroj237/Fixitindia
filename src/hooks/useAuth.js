// Firebase Auth hook — manages auth state, Google Sign-In, profile creation
// Supports demo mode when Firebase is not configured
import { useState, useEffect } from "react";
import { signInWithPopup, signOut as fbSignOut, onAuthStateChanged } from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, googleProvider, db, isDemoMode } from "../services/firebase";

// Demo user for when Firebase is not configured
const DEMO_USER = {
    uid: "demo-user-001",
    displayName: "Demo Citizen",
    email: "demo@fixitindia.app",
    photoURL: "https://ui-avatars.com/api/?name=Demo+Citizen&background=FF4500&color=fff&size=128",
};

const DEMO_PROFILE = {
    uid: "demo-user-001",
    name: "Demo Citizen",
    photoURL: "https://ui-avatars.com/api/?name=Demo+Citizen&background=FF4500&color=fff&size=128",
    reportsCount: 7,
    upvotesGiven: 23,
    joinedAt: new Date(),
    verified: true,
};

export function useAuth() {
    const [user, setUser] = useState(isDemoMode ? DEMO_USER : null);
    const [userProfile, setUserProfile] = useState(isDemoMode ? DEMO_PROFILE : null);
    const [loading, setLoading] = useState(!isDemoMode);

    useEffect(() => {
        if (isDemoMode) return;
        if (!auth) {
            setLoading(false);
            return;
        }

        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            if (firebaseUser) {
                setUser(firebaseUser);
                try {
                    const userRef = doc(db, "users", firebaseUser.uid);
                    const userSnap = await getDoc(userRef);

                    if (userSnap.exists()) {
                        setUserProfile(userSnap.data());
                    } else {
                        const newProfile = {
                            uid: firebaseUser.uid,
                            name: firebaseUser.displayName || "Anonymous",
                            photoURL: firebaseUser.photoURL || "",
                            reportsCount: 0,
                            upvotesGiven: 0,
                            joinedAt: serverTimestamp(),
                            verified: false,
                        };
                        await setDoc(userRef, newProfile);
                        setUserProfile(newProfile);
                    }
                } catch (err) {
                    console.error("Error fetching user profile:", err);
                }
            } else {
                setUser(null);
                setUserProfile(null);
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const signIn = async () => {
        if (isDemoMode) {
            setUser(DEMO_USER);
            setUserProfile(DEMO_PROFILE);
            return;
        }
        try {
            setLoading(true);
            await signInWithPopup(auth, googleProvider);
        } catch (error) {
            console.error("Sign-in error:", error);
            setLoading(false);
        }
    };

    const signOutUser = async () => {
        if (isDemoMode) {
            setUser(null);
            setUserProfile(null);
            return;
        }
        try {
            await fbSignOut(auth);
        } catch (error) {
            console.error("Sign-out error:", error);
        }
    };

    return { user, userProfile, loading, signIn, signOut: signOutUser };
}
