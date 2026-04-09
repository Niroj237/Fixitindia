// GPS Geolocation hook — auto-detects lat/lng, resolves to nearest sector
import { useState, useEffect, useCallback } from "react";
import { GURUGRAM_SECTORS } from "../constants/sectors";

// Approximate center coordinates for Gurugram sectors
const SECTOR_COORDS = {
    "Sector 1": { lat: 28.4595, lng: 77.0266 },
    "Sector 4": { lat: 28.4650, lng: 77.0290 },
    "Sector 7": { lat: 28.4710, lng: 77.0310 },
    "Sector 9": { lat: 28.4600, lng: 77.0370 },
    "Sector 10": { lat: 28.4530, lng: 77.0410 },
    "Sector 14": { lat: 28.4680, lng: 77.0400 },
    "Sector 15": { lat: 28.4720, lng: 77.0450 },
    "Sector 17": { lat: 28.4650, lng: 77.0500 },
    "Sector 22": { lat: 28.4900, lng: 77.0570 },
    "Sector 23": { lat: 28.4930, lng: 77.0540 },
    "Sector 29": { lat: 28.4580, lng: 77.0620 },
    "Sector 31": { lat: 28.4490, lng: 77.0510 },
    "Sector 33": { lat: 28.4400, lng: 77.0550 },
    "Sector 38": { lat: 28.4380, lng: 77.0470 },
    "Sector 40": { lat: 28.4310, lng: 77.0400 },
    "Sector 42": { lat: 28.4280, lng: 77.0350 },
    "Sector 45": { lat: 28.4230, lng: 77.0280 },
    "Sector 47": { lat: 28.4200, lng: 77.0230 },
    "Sector 49": { lat: 28.4140, lng: 77.0400 },
    "Sector 54": { lat: 28.4430, lng: 77.0720 },
    "Sector 56": { lat: 28.4350, lng: 77.0750 },
    "Udyog Vihar": { lat: 28.4983, lng: 77.0886 },
    "Cyber City": { lat: 28.4940, lng: 77.0880 },
    "Golf Course Road": { lat: 28.4452, lng: 77.0650 },
    "DLF Phase 1": { lat: 28.4722, lng: 77.0930 },
    "DLF Phase 2": { lat: 28.4750, lng: 77.0970 },
    "DLF Phase 3": { lat: 28.4780, lng: 77.1010 },
    "Palam Vihar": { lat: 28.4840, lng: 77.0420 },
    "Sohna Road": { lat: 28.4180, lng: 77.0560 },
    "MG Road": { lat: 28.4793, lng: 77.0800 },
    "Old Gurgaon": { lat: 28.4595, lng: 77.0266 },
    "Manesar": { lat: 28.3590, lng: 76.9350 },
};

export function useLocation() {
    const [location, setLocation] = useState(null);
    const [sector, setSector] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const detectLocation = useCallback(() => {
        if (!navigator.geolocation) {
            setError("Geolocation not supported");
            return;
        }

        setLoading(true);
        setError(null);

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const coords = {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude,
                };
                setLocation(coords);

                // Find nearest sector
                const nearest = findNearestSector(coords.lat, coords.lng);
                setSector(nearest);
                setLoading(false);
            },
            (err) => {
                console.error("Geolocation error:", err);
                setError("Unable to detect location. Please select manually.");
                // Default to Gurugram center
                setLocation({ lat: 28.4595, lng: 77.0266 });
                setSector("Sector 29");
                setLoading(false);
            },
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
        );
    }, []);

    // Auto-detect on mount
    useEffect(() => {
        detectLocation();
    }, [detectLocation]);

    const setSectorManually = useCallback((sectorName) => {
        setSector(sectorName);
        const coords = SECTOR_COORDS[sectorName];
        if (coords) {
            setLocation(coords);
        }
    }, []);

    return {
        location,
        sector,
        loading,
        error,
        detectLocation,
        setSectorManually,
    };
}

function findNearestSector(lat, lng) {
    let nearest = "Sector 29"; // default
    let minDist = Infinity;

    for (const [name, coords] of Object.entries(SECTOR_COORDS)) {
        const dist = Math.sqrt(
            Math.pow(lat - coords.lat, 2) + Math.pow(lng - coords.lng, 2)
        );
        if (dist < minDist) {
            minDist = dist;
            nearest = name;
        }
    }

    return nearest;
}
