// App.jsx — Main app with routing, onboarding gate, auth gate, bottom nav
import React, { useState, useEffect } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import Onboarding from "./components/Onboarding/Onboarding";
import AuthScreen from "./components/Auth/AuthScreen";
import Feed from "./components/Feed/Feed";
import Report from "./components/Report/Report";
import MapView from "./components/Map/MapView";
import Stats from "./components/Stats/Stats";
import Profile from "./components/Profile/Profile";
import IssueDetail from "./components/Detail/IssueDetail";
import BottomNav from "./components/shared/BottomNav";
import FAB from "./components/shared/FAB";
import { useAuth } from "./hooks/useAuth";
import { useIssues } from "./hooks/useIssues";
import { useLocation as useGeoLocation } from "./hooks/useLocation";

export default function App() {
    const { user, userProfile, loading, signIn, signOut } = useAuth();
    const { location: userLocation } = useGeoLocation();
    const routeLocation = useLocation();

    // All issues for map & stats (no filter so we get everything)
    const { issues: allIssues } = useIssues("all");

    // Onboarding state
    const [showOnboarding, setShowOnboarding] = useState(
        !localStorage.getItem("fixitindia_onboarded")
    );

    // Show onboarding if first visit
    if (showOnboarding) {
        return <Onboarding onComplete={() => setShowOnboarding(false)} />;
    }

    // Auth loading
    if (loading) {
        return (
            <div className="h-screen bg-bg flex flex-col items-center justify-center gap-4">
                <div className="w-10 h-10 border-2 border-primary/30 border-t-primary rounded-full animate-spin-slow" />
                <p className="text-muted text-sm">Loading FixIt India...</p>
            </div>
        );
    }

    // Not authenticated
    if (!user) {
        return <AuthScreen onSignIn={signIn} loading={loading} />;
    }

    // Check if we need to hide bottom nav (on detail or report pages)
    const hideNav =
        routeLocation.pathname.startsWith("/issue/") ||
        routeLocation.pathname === "/report";

    return (
        <div className="h-screen bg-bg flex flex-col">
            <div className="flex-1 overflow-hidden relative">
                <Routes>
                    <Route
                        path="/feed"
                        element={<Feed user={user} userLocation={userLocation} />}
                    />
                    <Route
                        path="/report"
                        element={<Report user={user} />}
                    />
                    <Route
                        path="/map"
                        element={<MapView issues={allIssues} />}
                    />
                    <Route
                        path="/stats"
                        element={<Stats issues={allIssues} />}
                    />
                    <Route
                        path="/profile"
                        element={
                            <Profile
                                user={user}
                                userProfile={userProfile}
                                onSignOut={signOut}
                            />
                        }
                    />
                    <Route
                        path="/issue/:id"
                        element={<IssueDetail userId={user?.uid} />}
                    />
                    <Route path="*" element={<Navigate to="/feed" replace />} />
                </Routes>
            </div>

            {!hideNav && (
                <>
                    <FAB />
                    <BottomNav />
                </>
            )}
        </div>
    );
}
