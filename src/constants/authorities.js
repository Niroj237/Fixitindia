// Gurugram Authority Mapping — hardcoded data for civic authority resolution
// SDG 16.6 — Develop accountable institutions

export const AUTHORITY_MAP = {
    MCG: {
        name: "Municipal Corporation Gurugram",
        zones: {
            "Zone 1": {
                wards: [1, 2, 3, 4, 5],
                contractor: "Ecogreen Enviro Solutions",
                contact: "0124-2320001",
            },
            "Zone 2": {
                wards: [6, 7, 8, 9, 10],
                contractor: "NCC Urban Infrastructure",
                contact: "0124-2320008",
            },
            "Zone 3": {
                wards: [11, 12, 13, 14, 15],
                contractor: "Haryana Urban Dev Corp",
                contact: "0124-2320015",
            },
            "Zone 4": {
                wards: [16, 17, 18, 19, 20],
                contractor: "DHBVN Contractor Division",
                contact: "0124-2320022",
            },
        },
    },
    GMDA: {
        name: "Gurugram Metro Dev. Authority",
        zones: {
            "Zone 1": {
                areas: ["Udyog Vihar", "Cyber City"],
                contractor: "G R Infraprojects Ltd",
                contact: "0124-2335000",
            },
            "Zone 2": {
                areas: ["Golf Course Road", "Sector 54", "Sector 56"],
                contractor: "Afcons Infrastructure",
                contact: "0124-2335010",
            },
        },
    },
    HSVP: {
        name: "Haryana Shahari Vikas Pradhikaran",
        zones: {
            "Zone A": {
                areas: ["DLF Phase 1", "DLF Phase 2", "DLF Phase 3"],
                contractor: "L&T Construction Ltd",
                contact: "0124-2366000",
            },
            "Zone B": {
                areas: ["Palam Vihar", "Sector 23", "Sector 22"],
                contractor: "Simplex Infra Ltd",
                contact: "0124-2366010",
            },
        },
    },
    NHAI: {
        name: "National Highways Authority of India",
        roads: ["NH-48", "NH-248A", "Dwarka Expressway"],
        contractor: "Dilip Buildcon Ltd",
        contact: "1800-11-6886",
    },
};
