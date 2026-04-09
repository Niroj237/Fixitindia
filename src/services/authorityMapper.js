// Authority Mapper — resolves GPS/sector to responsible government authority
// SDG 16.6 — Develop accountable institutions

import { AUTHORITY_MAP } from "../constants/authorities";
import { GURUGRAM_SECTORS } from "../constants/sectors";

/**
 * Given a sector name, returns the responsible authority details
 */
export function getAuthorityForSector(sectorName) {
    const sector = GURUGRAM_SECTORS.find(
        (s) => s.name.toLowerCase() === sectorName.toLowerCase()
    );

    if (!sector) {
        // Default to MCG Zone 1 if sector not found
        return {
            name: "Municipal Corporation Gurugram",
            body: "MCG",
            contractor: "Ecogreen Enviro Solutions",
            contact: "0124-2320001",
            zone: "Zone 1",
        };
    }

    const authorityKey = sector.authority;
    const authority = AUTHORITY_MAP[authorityKey];

    if (authorityKey === "NHAI") {
        return {
            name: authority.name,
            body: "NHAI",
            contractor: authority.contractor,
            contact: authority.contact,
            zone: "National Highway",
        };
    }

    const zone = authority.zones[sector.zone];
    if (!zone) {
        return {
            name: authority.name,
            body: authorityKey,
            contractor: "Not assigned",
            contact: "N/A",
            zone: sector.zone || "Unknown",
        };
    }

    return {
        name: authority.name,
        body: authorityKey,
        contractor: zone.contractor,
        contact: zone.contact,
        zone: sector.zone,
    };
}

/**
 * Get ward number for a sector
 */
export function getWardForSector(sectorName) {
    const sector = GURUGRAM_SECTORS.find(
        (s) => s.name.toLowerCase() === sectorName.toLowerCase()
    );
    return sector?.ward || null;
}

/**
 * Get all sector names for dropdown
 */
export function getAllSectorNames() {
    return GURUGRAM_SECTORS.map((s) => s.name);
}
