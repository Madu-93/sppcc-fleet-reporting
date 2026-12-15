import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const REPORT_DATE = "2026-12-14";

interface HubSeedDef {
  accountUsername: string;
  code: string;
  hubCode: string;
  name: string;
  county: string;
  location: string;
  initialStockL: number;
  fuelUsedToDateL: number;
  tankerCapacityL: number;
  lowStockThresholdL: number;
  avgDailyBurnL: number;
  hasDailyBurn: boolean;
  reportStatus: "SUBMITTED" | "NO_REPORT";
  remarks: string;
}

interface FleetSeedRow {
  assetId: string;
  hubCode: string;
  county: string;
  equipCode: string;
  equipment: string;
  gsaCode: string | null;
  operator: string;
}

interface RoadWorkSeedRow {
  hubCode: string;
  corridorName: string;
  activityType: string;
  kmCompleted: number;
  notes: string;
}

const HUBS: HubSeedDef[] = [
  {
    accountUsername: "hub01",
    code: "HUB-01",
    hubCode: "BOM-H1",
    name: "Hub 01 — Bomi Hub 1",
    county: "Bomi",
    location: "Tubmanburg / Bomi",
    initialStockL: 1234,
    fuelUsedToDateL: 1766,
    tankerCapacityL: 3000,
    lowStockThresholdL: 390,
    avgDailyBurnL: 195,
    hasDailyBurn: true,
    reportStatus: "SUBMITTED",
    remarks: "Tank sheet reading 8 Dec; works daily, no km sent on platform.",
  },
  {
    accountUsername: "hub02",
    code: "HUB-02",
    hubCode: "BON-H1",
    name: "Hub 02 — Bong Hub 1",
    county: "Bong",
    location: "Bong Hub 1 Corridor",
    initialStockL: 1884,
    fuelUsedToDateL: 1116,
    tankerCapacityL: 3000,
    lowStockThresholdL: 320,
    avgDailyBurnL: 160,
    hasDailyBurn: false,
    reportStatus: "SUBMITTED",
    remarks: "1,116 gal from earlier daily reports; Hub 1 sends little and is not on platform.",
  },
  {
    accountUsername: "hub03",
    code: "HUB-03",
    hubCode: "BON-H2",
    name: "Hub 03 — Bong Hub 2",
    county: "Bong",
    location: "Gbarnga / Bong Hub 2",
    initialStockL: 0,
    fuelUsedToDateL: 3000,
    tankerCapacityL: 3000,
    lowStockThresholdL: 320,
    avgDailyBurnL: 160,
    hasDailyBurn: true,
    reportStatus: "SUBMITTED",
    remarks: "Hub 2 fuel log 11 Dec: tank empty (0 gal); paper reports used; collectors re-measured km.",
  },
  {
    accountUsername: "hub04",
    code: "HUB-04",
    hubCode: "GBP-H1",
    name: "Hub 04 — Gbarpolu Hub 1",
    county: "Gbarpolu",
    location: "Bopolu / Gbarpolu",
    initialStockL: 1064,
    fuelUsedToDateL: 1936,
    tankerCapacityL: 3000,
    lowStockThresholdL: 380,
    avgDailyBurnL: 190,
    hasDailyBurn: true,
    reportStatus: "SUBMITTED",
    remarks: "Tank sheet 4 Dec; stopped after 4 Dec; machines rose from 4 (26 Nov, no oil) to 13 (4 Dec).",
  },
  {
    accountUsername: "hub05",
    code: "HUB-05",
    hubCode: "GBA-H1",
    name: "Hub 05 — Grand Bassa Hub 1",
    county: "Grand Bassa",
    location: "Buchanan / Grand Bassa",
    initialStockL: 1727,
    fuelUsedToDateL: 1273,
    tankerCapacityL: 3000,
    lowStockThresholdL: 260,
    avgDailyBurnL: 130,
    hasDailyBurn: false,
    reportStatus: "SUBMITTED",
    remarks: "Daily reports only; platform showed 30 gal on 26 Nov; tank leak and oil/grease shortage noted.",
  },
  {
    accountUsername: "hub06",
    code: "HUB-06",
    hubCode: "GBA-H2",
    name: "Hub 06 — Grand Bassa Hub 2",
    county: "Grand Bassa",
    location: "Grand Bassa Hub 2",
    initialStockL: 3000,
    fuelUsedToDateL: 0,
    tankerCapacityL: 3000,
    lowStockThresholdL: 260,
    avgDailyBurnL: 130,
    hasDailyBurn: false,
    reportStatus: "NO_REPORT",
    remarks: "No report received as of 14 Dec; 3,000 gal received is assumed.",
  },
  {
    accountUsername: "hub07",
    code: "HUB-07",
    hubCode: "GCM-H1",
    name: "Hub 07 — Grand Cape Mount Hub 1",
    county: "Grand Cape Mount",
    location: "Robertsport / Grand Cape Mount",
    initialStockL: 802,
    fuelUsedToDateL: 2198,
    tankerCapacityL: 3000,
    lowStockThresholdL: 236,
    avgDailyBurnL: 118,
    hasDailyBurn: true,
    reportStatus: "SUBMITTED",
    remarks: "Platform calculated 8 Dec; machines logged to 11 Dec, no km since 5 Dec; <1 day fuel left.",
  },
  {
    accountUsername: "hub08",
    code: "HUB-08",
    hubCode: "GGD-H1",
    name: "Hub 08 — Grand Gedeh Hub 1",
    county: "Grand Gedeh",
    location: "Zwedru / Grand Gedeh",
    initialStockL: 3000,
    fuelUsedToDateL: 0,
    tankerCapacityL: 3000,
    lowStockThresholdL: 260,
    avgDailyBurnL: 130,
    hasDailyBurn: false,
    reportStatus: "NO_REPORT",
    remarks: "No report sent as of 14 Dec; 3,000 gal received is assumed.",
  },
  {
    accountUsername: "hub09",
    code: "HUB-09",
    hubCode: "GKR-H1",
    name: "Hub 09 — Grand Kru Hub 1",
    county: "Grand Kru",
    location: "Barclayville / Grand Kru",
    initialStockL: 1035,
    fuelUsedToDateL: 1965,
    tankerCapacityL: 3000,
    lowStockThresholdL: 246,
    avgDailyBurnL: 123,
    hasDailyBurn: true,
    reportStatus: "SUBMITTED",
    remarks: "Itemised daily fuel log to 11 Dec; coordinator report 13 Dec (16 working days); 29.53 km counted.",
  },
  {
    accountUsername: "hub10",
    code: "HUB-10",
    hubCode: "LOF-H1",
    name: "Hub 10 — Lofa Hub 1",
    county: "Lofa",
    location: "Voinjama / Lofa Hub 1",
    initialStockL: 219,
    fuelUsedToDateL: 2781,
    tankerCapacityL: 3000,
    lowStockThresholdL: 330,
    avgDailyBurnL: 165,
    hasDailyBurn: false,
    reportStatus: "SUBMITTED",
    remarks: "Daily reports 16 Nov–8 Dec; platform shows ~806 gal drawn (conflict unresolved); stopped after 2 Dec.",
  },
  {
    accountUsername: "hub11",
    code: "HUB-11",
    hubCode: "LOF-H2",
    name: "Hub 11 — Lofa Hub 2",
    county: "Lofa",
    location: "Foya / Lofa Hub 2",
    initialStockL: 1610,
    fuelUsedToDateL: 1390,
    tankerCapacityL: 3000,
    lowStockThresholdL: 330,
    avgDailyBurnL: 165,
    hasDailyBurn: true,
    reportStatus: "SUBMITTED",
    remarks: "Equipment logs to 11 Dec on paper; 1,610 gal left is upper limit; 11.6 km logged.",
  },
  {
    accountUsername: "hub12",
    code: "HUB-12",
    hubCode: "MRG-H1",
    name: "Hub 12 — Margibi Hub 1",
    county: "Margibi",
    location: "Kakata / Margibi",
    initialStockL: 0,
    fuelUsedToDateL: 3000,
    tankerCapacityL: 3000,
    lowStockThresholdL: 260,
    avgDailyBurnL: 130,
    hasDailyBurn: true,
    reportStatus: "SUBMITTED",
    remarks: "Platform dipstick 10 Dec: tank empty (0 gal); pump meter spoilt; work stopped except finishing.",
  },
  {
    accountUsername: "hub13",
    code: "HUB-13",
    hubCode: "MRY-H1",
    name: "Hub 13 — Maryland Hub 1",
    county: "Maryland",
    location: "Harper / Maryland",
    initialStockL: 0,
    fuelUsedToDateL: 3000,
    tankerCapacityL: 3000,
    lowStockThresholdL: 220,
    avgDailyBurnL: 110,
    hasDailyBurn: true,
    reportStatus: "SUBMITTED",
    remarks: "County reports out of fuel 11 Dec; tank leak and ground loss flagged; machines waiting for fuel/next road.",
  },
  {
    accountUsername: "hub14",
    code: "HUB-14",
    hubCode: "MON-H1",
    name: "Hub 14 — Montserrado Hub 1",
    county: "Montserrado",
    location: "Monrovia / Montserrado",
    initialStockL: 1067,
    fuelUsedToDateL: 2168,
    tankerCapacityL: 3235,
    lowStockThresholdL: 120,
    avgDailyBurnL: 60,
    hasDailyBurn: true,
    reportStatus: "SUBMITTED",
    remarks: "3,235 gal received; no dipstick; machines idle since 9 Dec (no resident engineer or grader operator).",
  },
  {
    accountUsername: "hub15",
    code: "HUB-15",
    hubCode: "NIM-H1",
    name: "Hub 15 — Nimba Hub 1",
    county: "Nimba",
    location: "Sanniquellie & Ganta / Nimba Hub 1",
    initialStockL: 931,
    fuelUsedToDateL: 2069,
    tankerCapacityL: 3000,
    lowStockThresholdL: 440,
    avgDailyBurnL: 220,
    hasDailyBurn: true,
    reportStatus: "SUBMITTED",
    remarks: "Platform dipstick 10 Dec; active to 14 Dec; 19.0 km logged; <1 day fuel left.",
  },
  {
    accountUsername: "hub16",
    code: "HUB-16",
    hubCode: "NIM-H2",
    name: "Hub 16 — Nimba Hub 2",
    county: "Nimba",
    location: "Tappita / Nimba Hub 2",
    initialStockL: 3000,
    fuelUsedToDateL: 0,
    tankerCapacityL: 3000,
    lowStockThresholdL: 440,
    avgDailyBurnL: 220,
    hasDailyBurn: false,
    reportStatus: "NO_REPORT",
    remarks: "No report sent as of 14 Dec; 3,000 gal received is assumed.",
  },
  {
    accountUsername: "hub17",
    code: "HUB-17",
    hubCode: "RGE-H1",
    name: "Hub 17 — River Gee Hub 1",
    county: "River Gee",
    location: "Fish Town / River Gee",
    initialStockL: 84,
    fuelUsedToDateL: 2916,
    tankerCapacityL: 3000,
    lowStockThresholdL: 268,
    avgDailyBurnL: 134,
    hasDailyBurn: true,
    reportStatus: "SUBMITTED",
    remarks: "Platform 10 Dec; dipstick pending; 84 gal left (<1 day); mirror, tail light & mud guard repair needed.",
  },
  {
    accountUsername: "hub18",
    code: "HUB-18",
    hubCode: "RVC-H1",
    name: "Hub 18 — Rivercess Hub 1",
    county: "Rivercess",
    location: "Cestos City / Rivercess",
    initialStockL: 33,
    fuelUsedToDateL: 2967,
    tankerCapacityL: 3000,
    lowStockThresholdL: 400,
    avgDailyBurnL: 200,
    hasDailyBurn: true,
    reportStatus: "SUBMITTED",
    remarks: "Platform 12 Dec opening corrected from 731 to 176 gal (~33 gal left); no dipstick; 5.14 km counted.",
  },
  {
    accountUsername: "hub19",
    code: "HUB-19",
    hubCode: "SIN-H1",
    name: "Hub 19 — Sinoe Hub 1",
    county: "Sinoe",
    location: "Greenville / Sinoe",
    initialStockL: 1352,
    fuelUsedToDateL: 1648,
    tankerCapacityL: 3000,
    lowStockThresholdL: 260,
    avgDailyBurnL: 130,
    hasDailyBurn: true,
    reportStatus: "SUBMITTED",
    remarks: "County sum to 9 Dec; 150 gal provided to Coastal Defense excavator during rescue work.",
  },
];

const ROAD_WORK_LOGS: RoadWorkSeedRow[] = [
  // Margibi (14.4 km)
  { hubCode: "MRG-H1", corridorName: "EJ Yancy School / Old Cassava Market Rd to CH Rennie Hospital (via New 14th Rd to Kakata Police Station)", activityType: "Road Work", kmCompleted: 2.9, notes: "Field report 16 Nov to 9 Dec (part of 13 km itemized road list)" },
  { hubCode: "MRG-H1", corridorName: "Bong Mines Rd, Kpata Town, Bassa Community Hill (via Kakata General Market & YMCA to BWI Back Gate)", activityType: "Road Work", kmCompleted: 1.3, notes: "Field report 16 Nov to 9 Dec" },
  { hubCode: "MRG-H1", corridorName: "Barkolleh Hospital Junction to KRTTI Camp & Adjacent Roads (to swamp linking AFL Camp & Kakata Central Prison)", activityType: "Road Work", kmCompleted: 2.3, notes: "Field report 16 Nov to 9 Dec" },
  { hubCode: "MRG-H1", corridorName: "World Bank First Junction via Benville to Kakata Central Prison", activityType: "Road Work", kmCompleted: 2.2, notes: "Field report 16 Nov to 9 Dec" },
  { hubCode: "MRG-H1", corridorName: "Benville Community Junction via Adjacent Roads to Mandina Road Junction", activityType: "Road Work", kmCompleted: 1.7, notes: "Field report 16 Nov to 9 Dec" },
  { hubCode: "MRG-H1", corridorName: "Mandina Junction via Francis Loiwes Farm to Borlorla Road", activityType: "Road Work", kmCompleted: 2.6, notes: "Field report 16 Nov to 9 Dec" },
  { hubCode: "MRG-H1", corridorName: "Gotumoe Town Road", activityType: "Road Work (Light Work)", kmCompleted: 1.4, notes: "Accepted after hold; light work still being finished" },

  // River Gee (11.3 km)
  { hubCode: "RGE-H1", corridorName: "Kanweaken to Fish Town Summary (8 Roads, 16 Nov to 7 Dec)", activityType: "Road Work", kmCompleted: 10.4, notes: "Platform summary 10.4 km (8 roads listed as 10.0 km; counted as written)" },
  { hubCode: "RGE-H1", corridorName: "Former Sen. Wesseh Junction (9 Dec)", activityType: "Road Work", kmCompleted: 0.3, notes: "Reported after summary" },
  { hubCode: "RGE-H1", corridorName: "Kanweaken (11 Dec)", activityType: "Road Work", kmCompleted: 0.6, notes: "Reported after summary (29 km mobilization excluded)" },

  // Grand Cape Mount (28.1 km)
  { hubCode: "GCM-H1", corridorName: "Tienii-Sawelor Road", activityType: "Road Work", kmCompleted: 2.5, notes: "Deduplicated (entered 5 times, counted once)" },
  { hubCode: "GCM-H1", corridorName: "Robertsport City Roads (to 27 Nov)", activityType: "Road Work", kmCompleted: 7.6, notes: "Fuel usage aligns with distance" },
  { hubCode: "GCM-H1", corridorName: "Robertsport City Roads (1 to 5 Dec: 2+8+2+2+4)", activityType: "Road Work", kmCompleted: 18.0, notes: "Accepted after hold; ~33 gal/km fuel ratio flagged for review" },

  // Lofa Hub 2 (11.6 km)
  { hubCode: "LOF-H2", corridorName: "Foya, Kpeloe, Fornin, Bardainee, Essakongee to Kponordu", activityType: "Road Work", kmCompleted: 9.0, notes: "Hub 2 list replacing old 2 km from 17 Nov" },
  { hubCode: "LOF-H2", corridorName: "AG Power Quarter Road", activityType: "Road Work", kmCompleted: 1.0, notes: "Hub 2 list" },
  { hubCode: "LOF-H2", corridorName: "Kponbu Road to Kolahun Road (Lessasa, 600 m)", activityType: "Road Work", kmCompleted: 0.6, notes: "Hub 2 list (0.6 km)" },
  { hubCode: "LOF-H2", corridorName: "Shonbulinee to Gorkuma (Near Airfield)", activityType: "Road Work", kmCompleted: 1.0, notes: "Accepted after hold; marked '(yet)' in report" },

  // Maryland (6.352 km)
  { hubCode: "MRY-H1", corridorName: "Tubman University to Waa Hodo Town (Finished 8 Dec)", activityType: "Road Work", kmCompleted: 5.38, notes: "Finished 8 Dec; deduplicated across repeated reports" },
  { hubCode: "MRY-H1", corridorName: "Davenport Street, Harper City (11 Dec)", activityType: "Road Work", kmCompleted: 0.372, notes: "Platform 11 Dec" },
  { hubCode: "MRY-H1", corridorName: "White Street, Harper City (11 Dec)", activityType: "Road Work", kmCompleted: 0.6, notes: "Platform 11 Dec" },

  // Grand Bassa Hub 1 (6.0 km)
  { hubCode: "GBA-H1", corridorName: "Buchanan", activityType: "Road Work", kmCompleted: 6.0, notes: "Single report; not yet independently verified" },

  // Rivercess (5.14 km)
  { hubCode: "RVC-H1", corridorName: "Down Town Community, Cestos City", activityType: "Community / Road Work", kmCompleted: 5.14, notes: "Replaces earlier 3.7 km figure" },

  // Grand Kru (29.53 km)
  { hubCode: "GKR-H1", corridorName: "Barclayville City Roads (15 Nov to 11 Dec)", activityType: "Road Work", kmCompleted: 19.53, notes: "Coordinator report 13 Dec (replaces 12.591 km); 1,277 gal used (~65 gal/km)" },
  { hubCode: "GKR-H1", corridorName: "Picniccess Emergency Road (28 Nov to 7 Dec)", activityType: "Emergency Road Work", kmCompleted: 10.0, notes: "688 gal for 10 km (~69 gal/km)" },

  // Montserrado (9.7 km)
  { hubCode: "MON-H1", corridorName: "Fendell to Bentol", activityType: "Road Work", kmCompleted: 9.7, notes: "Reported since 16 Nov; machines idle since 9 Dec" },

  // Bong Hub 2 (16.4 km)
  { hubCode: "BON-H2", corridorName: "Rubber Factory: Old Iron Gate to LPMC (12 Dec)", activityType: "Road Work", kmCompleted: 1.1, notes: "Hub 2 Gbarnga report 12 Dec (replaces 7.06 km)" },
  { hubCode: "BON-H2", corridorName: "Rubber Factory: Police Station to LPMC Junction", activityType: "Road Work", kmCompleted: 1.8, notes: "Hub 2 re-measured" },
  { hubCode: "BON-H2", corridorName: "Rubber Factory: Crystal Palace to Gbansu", activityType: "Road Work", kmCompleted: 1.2, notes: "Hub 2 re-measured" },
  { hubCode: "BON-H2", corridorName: "Kokoyah Road to Leileikpalayea", activityType: "Road Work", kmCompleted: 2.2, notes: "Hub 2 re-measured" },
  { hubCode: "BON-H2", corridorName: "Kokoyah Road: Baptist Junction to Kokoyah Rd", activityType: "Road Work", kmCompleted: 2.5, notes: "Hub 2 re-measured" },
  { hubCode: "BON-H2", corridorName: "Kokoyah Road to Alice Store", activityType: "Road Work", kmCompleted: 2.1, notes: "Hub 2 re-measured (reported as '2.1-')" },
  { hubCode: "BON-H2", corridorName: "Progressive Street: Old Ganta Parking Station to Wolo Farm", activityType: "Road Work", kmCompleted: 3.0, notes: "Hub 2 re-measured" },
  { hubCode: "BON-H2", corridorName: "Dementa Road: Kokoyah Road to Dementa Town (3.5 km Road)", activityType: "Road Work", kmCompleted: 2.5, notes: "2.5 km completed; 1 km remaining (17.4 km report had counted 3.5 km)" },

  // Nimba Hub 1 (19.0 km)
  { hubCode: "NIM-H1", corridorName: "Sanniquellie: College View, Underground to Admin Building, Airfield (17 Nov–1 Dec)", activityType: "Road Work", kmCompleted: 7.8, notes: "Platform 2.6+0.7+0.8+0.5+1.9+1.3 (possible 7-day overlap noted)" },
  { hubCode: "NIM-H1", corridorName: "Ganta: Gbloryee to Gbuuyee (3 to 14 Dec)", activityType: "Road Work", kmCompleted: 4.3, notes: "Platform 0.8+1.3+0.9+1.3 (14 Dec)" },
  { hubCode: "NIM-H1", corridorName: "Ganta: Dorr Avenue and Hope Village (5 to 8 Dec)", activityType: "Community / Road Work", kmCompleted: 4.5, notes: "Platform 1.6+1.4+1.5" },
  { hubCode: "NIM-H1", corridorName: "Ganta: Bo to Saye Town (9 to 10 Dec)", activityType: "Road Work", kmCompleted: 2.4, notes: "Platform 0.8+1.6" },

  // Bomi (1.5 km)
  { hubCode: "BOM-H1", corridorName: "Ellen Avenue, Tubmanburg", activityType: "Road Work", kmCompleted: 1.5, notes: "17 Nov report; works daily with no additional km sent" },

  // Sinoe (0.15 km)
  { hubCode: "SIN-H1", corridorName: "Greenville to Farmerville Road (2.88 km Corridor)", activityType: "Road Work", kmCompleted: 0.15, notes: "Working on 2.88 km road since 7 Dec; 0.15 km counted to date" },
];

const FLEET_ROSTER: FleetSeedRow[] = [
  // Bomi (BOM-H1)
  { assetId: "BOM-H1-BD", hubCode: "BOM-H1", county: "Bomi", equipCode: "BD", equipment: "Bulldozer", gsaCode: "GSA-063-MPW-YM-09-BM-1", operator: "Benziki Doebo" },
  { assetId: "BOM-H1-BH", hubCode: "BOM-H1", county: "Bomi", equipCode: "BH", equipment: "Backhoe", gsaCode: null, operator: "Unassigned" },
  { assetId: "BOM-H1-CP", hubCode: "BOM-H1", county: "Bomi", equipCode: "CP", equipment: "Compactor", gsaCode: "GSA-061-MPW-YM-05-BM-1", operator: "Chellar Bestman" },
  { assetId: "BOM-H1-DT1", hubCode: "BOM-H1", county: "Bomi", equipCode: "DT1", equipment: "Dump Truck 1", gsaCode: "GSA-159-MPW-YM-01-BM-1", operator: "Joseph Joe Johnson" },
  { assetId: "BOM-H1-DT2", hubCode: "BOM-H1", county: "Bomi", equipCode: "DT2", equipment: "Dump Truck 2", gsaCode: "GSA-239-MPW-YM-01-BM-2", operator: "Fombah Duncan" },
  { assetId: "BOM-H1-DT3", hubCode: "BOM-H1", county: "Bomi", equipCode: "DT3", equipment: "Dump Truck 3", gsaCode: "GSA-240-MPW-YM-01-BM-3", operator: "Alphonso S.D. Tucker" },
  { assetId: "BOM-H1-DT4", hubCode: "BOM-H1", county: "Bomi", equipCode: "DT4", equipment: "Dump Truck 4", gsaCode: "GSA-241-MPW-YM-01-BM-4", operator: "Joseph Kundu" },
  { assetId: "BOM-H1-EX", hubCode: "BOM-H1", county: "Bomi", equipCode: "EX", equipment: "Excavator", gsaCode: "GSA-083-MPW-YM-06-BM-1", operator: "Yatta Massiquoi" },
  { assetId: "BOM-H1-FL", hubCode: "BOM-H1", county: "Bomi", equipCode: "FL", equipment: "Front-End Loader", gsaCode: "GSA-238-MPW-YM-09-BM-2", operator: "Eric S. Duo" },
  { assetId: "BOM-H1-FT", hubCode: "BOM-H1", county: "Bomi", equipCode: "FT", equipment: "Fuel Tanker", gsaCode: "GSA-001-MPW-YM-08-BM-1", operator: "Anthony T. Folley" },
  { assetId: "BOM-H1-LB", hubCode: "BOM-H1", county: "Bomi", equipCode: "LB", equipment: "Low Bed Trailer", gsaCode: "GSA-160-MPW-YM-02-BM-1", operator: "Unassigned" },
  { assetId: "BOM-H1-MG", hubCode: "BOM-H1", county: "Bomi", equipCode: "MG", equipment: "Motor Grader", gsaCode: "GSA-158-MPW-YM-03-BM-01", operator: "Peter Winnie" },
  { assetId: "BOM-H1-ST", hubCode: "BOM-H1", county: "Bomi", equipCode: "ST", equipment: "Service Truck", gsaCode: "GSA-044-MPW-YM-01-BM-1", operator: "Micheal Y. Mololu" },
  { assetId: "BOM-H1-WT", hubCode: "BOM-H1", county: "Bomi", equipCode: "WT", equipment: "Water Tanker", gsaCode: "GSA-030-MPW-YM-08-BM-2", operator: "Samuel K. Brown" },

  // Bong (BON-H1 & BON-H2)
  { assetId: "BON-H1-BD", hubCode: "BON-H1", county: "Bong", equipCode: "BD", equipment: "Bulldozer", gsaCode: "GSA-066-MPW-YM-09-BG-1", operator: "P. Richard Dolo" },
  { assetId: "BON-H2-BD", hubCode: "BON-H2", county: "Bong", equipCode: "BD", equipment: "Bulldozer", gsaCode: null, operator: "Samuel J Carter Jr" },
  { assetId: "BON-H1-BH", hubCode: "BON-H1", county: "Bong", equipCode: "BH", equipment: "Backhoe", gsaCode: "GSA-168-MPW-YM-07-BG-1", operator: "Amos Kollie" },
  { assetId: "BON-H2-BH", hubCode: "BON-H2", county: "Bong", equipCode: "BH", equipment: "Backhoe", gsaCode: null, operator: "Unassigned" },
  { assetId: "BON-H1-CP", hubCode: "BON-H1", county: "Bong", equipCode: "CP", equipment: "Compactor", gsaCode: "GSA-174-MPW-YM-05-BG-1", operator: "Esther Pillaypoul" },
  { assetId: "BON-H2-CP", hubCode: "BON-H2", county: "Bong", equipCode: "CP", equipment: "Compactor", gsaCode: null, operator: "Tamba Suieh" },
  { assetId: "BON-H1-DT1", hubCode: "BON-H1", county: "Bong", equipCode: "DT1", equipment: "Dump Truck 1", gsaCode: "GSA-212-MPW-YM-01-BG-1", operator: "Sumo A. Korlorwood" },
  { assetId: "BON-H2-DT1", hubCode: "BON-H2", county: "Bong", equipCode: "DT1", equipment: "Dump Truck 1", gsaCode: null, operator: "Joshua A Mulbah" },
  { assetId: "BON-H1-DT2", hubCode: "BON-H1", county: "Bong", equipCode: "DT2", equipment: "Dump Truck 2", gsaCode: "GSA-170-MPW-YM-01-BG-1", operator: "Obediah Cooper" },
  { assetId: "BON-H2-DT2", hubCode: "BON-H2", county: "Bong", equipCode: "DT2", equipment: "Dump Truck 2", gsaCode: null, operator: "Francis F Fayiah" },
  { assetId: "BON-H1-DT3", hubCode: "BON-H1", county: "Bong", equipCode: "DT3", equipment: "Dump Truck 3", gsaCode: "GSA-272-MPW-YM-01-BG-3", operator: "Freeman N. Martin" },
  { assetId: "BON-H2-DT3", hubCode: "BON-H2", county: "Bong", equipCode: "DT3", equipment: "Dump Truck 3", gsaCode: null, operator: "Solo Kromah" },
  { assetId: "BON-H1-DT4", hubCode: "BON-H1", county: "Bong", equipCode: "DT4", equipment: "Dump Truck 4", gsaCode: "GSA-273-MPW-YM-01-BG-4", operator: "Musu Sesay" },
  { assetId: "BON-H2-DT4", hubCode: "BON-H2", county: "Bong", equipCode: "DT4", equipment: "Dump Truck 4", gsaCode: null, operator: "Julater G Yowaway" },
  { assetId: "BON-H1-EX", hubCode: "BON-H1", county: "Bong", equipCode: "EX", equipment: "Excavator", gsaCode: "GSA-088-MPW-YM-06-BG-1", operator: "Victoria Jones" },
  { assetId: "BON-H2-EX", hubCode: "BON-H2", county: "Bong", equipCode: "EX", equipment: "Excavator", gsaCode: null, operator: "Joseph Varney" },
  { assetId: "BON-H1-FL", hubCode: "BON-H1", county: "Bong", equipCode: "FL", equipment: "Front-End Loader", gsaCode: "GSA-233-MPW-YM-09-BG-3", operator: "Abraham Mulbah" },
  { assetId: "BON-H2-FL", hubCode: "BON-H2", county: "Bong", equipCode: "FL", equipment: "Front-End Loader", gsaCode: null, operator: "Unassigned" },
  { assetId: "BON-H1-FT", hubCode: "BON-H1", county: "Bong", equipCode: "FT", equipment: "Fuel Tanker", gsaCode: "GSA-007-MPW-YM-08-BG-1", operator: "Henry D. Dweh" },
  { assetId: "BON-H2-FT", hubCode: "BON-H2", county: "Bong", equipCode: "FT", equipment: "Fuel Tanker", gsaCode: null, operator: "John Kollie" },
  { assetId: "BON-H1-LB", hubCode: "BON-H1", county: "Bong", equipCode: "LB", equipment: "Low Bed Trailer", gsaCode: "GSA-172-MPW-YM-02-BG-1", operator: "John Kollie" },
  { assetId: "BON-H2-LB", hubCode: "BON-H2", county: "Bong", equipCode: "LB", equipment: "Low Bed Trailer", gsaCode: null, operator: "Prince Moore" },
  { assetId: "BON-H1-MG", hubCode: "BON-H1", county: "Bong", equipCode: "MG", equipment: "Motor Grader", gsaCode: "GSA-169-MPW-YM-03-BG-1", operator: "Unassigned" },
  { assetId: "BON-H2-MG", hubCode: "BON-H2", county: "Bong", equipCode: "MG", equipment: "Motor Grader", gsaCode: null, operator: "Kerkula Siafa" },
  { assetId: "BON-H1-ST", hubCode: "BON-H1", county: "Bong", equipCode: "ST", equipment: "Service Truck", gsaCode: "GSA-039-MPW-YM-10-BG-1", operator: "Hanse D. Beyan Sr." },
  { assetId: "BON-H2-ST", hubCode: "BON-H2", county: "Bong", equipCode: "ST", equipment: "Service Truck", gsaCode: null, operator: "Andrew A Toukolon" },
  { assetId: "BON-H1-TH", hubCode: "BON-H1", county: "Bong", equipCode: "TH", equipment: "Tractor Head", gsaCode: null, operator: "Abraham Kamara" },
  { assetId: "BON-H1-WT", hubCode: "BON-H1", county: "Bong", equipCode: "WT", equipment: "Water Tanker", gsaCode: "GSA-034-MPW-YM-08-BG-3", operator: "Morris Kpeleh" },
  { assetId: "BON-H2-WT", hubCode: "BON-H2", county: "Bong", equipCode: "WT", equipment: "Water Tanker", gsaCode: null, operator: "Unassigned" },

  // Gbarpolu (GBP-H1)
  { assetId: "GBP-H1-BD", hubCode: "GBP-H1", county: "Gbarpolu", equipCode: "BD", equipment: "Bulldozer", gsaCode: "GSA-073-MPW-YM-09-GP-01", operator: "Daniel Fahnklin" },
  { assetId: "GBP-H1-BH", hubCode: "GBP-H1", county: "Gbarpolu", equipCode: "BH", equipment: "Backhoe", gsaCode: null, operator: "Unassigned" },
  { assetId: "GBP-H1-CP", hubCode: "GBP-H1", county: "Gbarpolu", equipCode: "CP", equipment: "Compactor", gsaCode: "GSA-131-MPW-YM-05-GP-01", operator: "Archie Wessley" },
  { assetId: "GBP-H1-DT1", hubCode: "GBP-H1", county: "Gbarpolu", equipCode: "DT1", equipment: "Dump Truck 1", gsaCode: "GSA-268-MPW-YM-01-GP-01", operator: "Joseph G. Paye" },
  { assetId: "GBP-H1-DT2", hubCode: "GBP-H1", county: "Gbarpolu", equipCode: "DT2", equipment: "Dump Truck 2", gsaCode: "GSA-269-MPW-YM-01-GP-02", operator: "Famata Yarkpawolo" },
  { assetId: "GBP-H1-DT3", hubCode: "GBP-H1", county: "Gbarpolu", equipCode: "DT3", equipment: "Dump Truck 3", gsaCode: "GSA-270-MPW-YM-01-GP-03", operator: "Peterson Kuku" },
  { assetId: "GBP-H1-DT4", hubCode: "GBP-H1", county: "Gbarpolu", equipCode: "DT4", equipment: "Dump Truck 4", gsaCode: "GSA-271-MPW-YM-01-GP-04", operator: "Unassigned" },
  { assetId: "GBP-H1-EX", hubCode: "GBP-H1", county: "Gbarpolu", equipCode: "EX", equipment: "Excavator", gsaCode: "GSA-092-MPW-YM-06-GP-01", operator: "Aaron P. Flomo" },
  { assetId: "GBP-H1-FL", hubCode: "GBP-H1", county: "Gbarpolu", equipCode: "FL", equipment: "Front-End Loader", gsaCode: "GSA-227-MPW-YM-09-GP-02", operator: "Momo Sirleaf" },
  { assetId: "GBP-H1-FT", hubCode: "GBP-H1", county: "Gbarpolu", equipCode: "FT", equipment: "Fuel Tanker", gsaCode: "GSA-006-MPW-YM-08-GP-01", operator: "Mark S. Dahn" },
  { assetId: "GBP-H1-LB", hubCode: "GBP-H1", county: "Gbarpolu", equipCode: "LB", equipment: "Low Bed Trailer", gsaCode: "GSA-133-MPW-YM-02-GP-01", operator: "Isiaka Dagoseh" },
  { assetId: "GBP-H1-MG", hubCode: "GBP-H1", county: "Gbarpolu", equipCode: "MG", equipment: "Motor Grader", gsaCode: "GSA-131-MPW-YM-03-GP-01", operator: "Unassigned" },
  { assetId: "GBP-H1-ST", hubCode: "GBP-H1", county: "Gbarpolu", equipCode: "ST", equipment: "Service Truck", gsaCode: "GSA-048-MPW-YM-10-GP-01", operator: "James Toomey" },
  { assetId: "GBP-H1-WT", hubCode: "GBP-H1", county: "Gbarpolu", equipCode: "WT", equipment: "Water Tanker", gsaCode: "GSA-026-MPW-YM-08-GP-02", operator: "Rufus Kollie" },

  // Grand Bassa (GBA-H1 & GBA-H2)
  { assetId: "GBA-H1-BD", hubCode: "GBA-H1", county: "Grand Bassa", equipCode: "BD", equipment: "Bulldozer", gsaCode: "GSA-064-MPW-YM-09-GB-1", operator: "Alex S. Tarphe" },
  { assetId: "GBA-H2-BD", hubCode: "GBA-H2", county: "Grand Bassa", equipCode: "BD", equipment: "Bulldozer", gsaCode: "GSA-068-MPW-YM-09-GB-2", operator: "Oldpa Xwegar" },
  { assetId: "GBA-H1-BH", hubCode: "GBA-H1", county: "Grand Bassa", equipCode: "BH", equipment: "Backhoe", gsaCode: "GSA-119-MPW-YM-07-GB-1", operator: "Marvin H. Smith" },
  { assetId: "GBA-H2-BH", hubCode: "GBA-H2", county: "Grand Bassa", equipCode: "BH", equipment: "Backhoe", gsaCode: "GSA-118-MPW-YM-07-GB-2", operator: "Boimah Zinnah" },
  { assetId: "GBA-H1-CP", hubCode: "GBA-H1", county: "Grand Bassa", equipCode: "CP", equipment: "Compactor", gsaCode: "GSA-114-MPW-YM-05GB--1", operator: "Musu T. Zor" },
  { assetId: "GBA-H2-CP", hubCode: "GBA-H2", county: "Grand Bassa", equipCode: "CP", equipment: "Compactor", gsaCode: "GSA-115-MPW-YM-05-GB-2", operator: "Luke P. Dennis" },
  { assetId: "GBA-H1-DT1", hubCode: "GBA-H1", county: "Grand Bassa", equipCode: "DT1", equipment: "Dump Truck 1", gsaCode: "GSA-120-MPW-YM-01-GB-1", operator: "Cyrus David" },
  { assetId: "GBA-H2-DT1", hubCode: "GBA-H2", county: "Grand Bassa", equipCode: "DT1", equipment: "Dump Truck 1", gsaCode: "GSA-259-MPW-YM-01-GB-5", operator: "Ali Donzo" },
  { assetId: "GBA-H1-DT2", hubCode: "GBA-H1", county: "Grand Bassa", equipCode: "DT2", equipment: "Dump Truck 2", gsaCode: "GSA-121-MPW-YM-01-GB-2", operator: "Anthony Bamba" },
  { assetId: "GBA-H2-DT2", hubCode: "GBA-H2", county: "Grand Bassa", equipCode: "DT2", equipment: "Dump Truck 2", gsaCode: "GSA-260-MPW-YM-01-GB-6", operator: "Peter Whoway" },
  { assetId: "GBA-H1-DT3", hubCode: "GBA-H1", county: "Grand Bassa", equipCode: "DT3", equipment: "Dump Truck 3", gsaCode: "GSA-122-MPW-YM-01-GB-3", operator: "Sackie Varpilah" },
  { assetId: "GBA-H2-DT3", hubCode: "GBA-H2", county: "Grand Bassa", equipCode: "DT3", equipment: "Dump Truck 3", gsaCode: null, operator: "Sundayboy James" },
  { assetId: "GBA-H1-DT4", hubCode: "GBA-H1", county: "Grand Bassa", equipCode: "DT4", equipment: "Dump Truck 4", gsaCode: "GSA-258-MPW-YM-01-GB-4", operator: "Jeffery Akins" },
  { assetId: "GBA-H2-DT4", hubCode: "GBA-H2", county: "Grand Bassa", equipCode: "DT4", equipment: "Dump Truck 4", gsaCode: null, operator: "Garmonyou Freeman" },
  { assetId: "GBA-H1-EX", hubCode: "GBA-H1", county: "Grand Bassa", equipCode: "EX", equipment: "Excavator", gsaCode: "GSA-086-MPW-YM-06-GB-1", operator: "Unassigned" },
  { assetId: "GBA-H2-EX", hubCode: "GBA-H2", county: "Grand Bassa", equipCode: "EX", equipment: "Excavator", gsaCode: "GSA-087-MPW-YM-06-GB-2", operator: "Ruth Princes Cooper" },
  { assetId: "GBA-H1-FL", hubCode: "GBA-H1", county: "Grand Bassa", equipCode: "FL", equipment: "Front-End Loader", gsaCode: "GSA-247-MPW-YM-09-GB-3", operator: "Moses Sackie??" },
  { assetId: "GBA-H2-FL", hubCode: "GBA-H2", county: "Grand Bassa", equipCode: "FL", equipment: "Front-End Loader", gsaCode: "GSA-250-MPW-YM-09-GB-4", operator: "Stephen Y. Kekeh" },
  { assetId: "GBA-H1-FT", hubCode: "GBA-H1", county: "Grand Bassa", equipCode: "FT", equipment: "Fuel Tanker", gsaCode: "GSA-002-MPW-YM-08-GB-1", operator: "Daniel S. Zuor" },
  { assetId: "GBA-H2-FT", hubCode: "GBA-H2", county: "Grand Bassa", equipCode: "FT", equipment: "Fuel Tanker", gsaCode: "GSA-003-MPW-YM-08-GB-2", operator: "Emmanuel Oldpa Nah" },
  { assetId: "GBA-H1-LB", hubCode: "GBA-H1", county: "Grand Bassa", equipCode: "LB", equipment: "Low Bed Trailer", gsaCode: "GSA-116-MPW-YM-02-GB-1", operator: "Wana Fahnloe" },
  { assetId: "GBA-H2-LB", hubCode: "GBA-H2", county: "Grand Bassa", equipCode: "LB", equipment: "Low Bed Trailer", gsaCode: "GSA-117-MPW-YM-02-GB-2", operator: "Abraham Jappah" },
  { assetId: "GBA-H1-MG", hubCode: "GBA-H1", county: "Grand Bassa", equipCode: "MG", equipment: "Motor Grader", gsaCode: "GSA-123-MPW-YM-03GB--1", operator: "Edwin S. Fayiah" },
  { assetId: "GBA-H2-MG", hubCode: "GBA-H2", county: "Grand Bassa", equipCode: "MG", equipment: "Motor Grader", gsaCode: "GSA-124-MPW-YM-03-GB-2", operator: "Amos N. Smith" },
  { assetId: "GBA-H1-ST", hubCode: "GBA-H1", county: "Grand Bassa", equipCode: "ST", equipment: "Service Truck", gsaCode: "GSA-046-MPW-YM-10-GB-1", operator: "Joshua Greeves" },
  { assetId: "GBA-H2-ST", hubCode: "GBA-H2", county: "Grand Bassa", equipCode: "ST", equipment: "Service Truck", gsaCode: "GSA-043-MPW-YM-10-GB-2", operator: "David T. Lloyd" },
  { assetId: "GBA-H1-WT", hubCode: "GBA-H1", county: "Grand Bassa", equipCode: "WT", equipment: "Water Tanker", gsaCode: "GSA-033-MPW-YM-08GB--3", operator: "Moses K. Vah" },
  { assetId: "GBA-H2-WT", hubCode: "GBA-H2", county: "Grand Bassa", equipCode: "WT", equipment: "Water Tanker", gsaCode: "GSA-201-MPW-YM-08-GB-4", operator: "Leo M. James" },

  // Grand Cape Mount (GCM-H1)
  { assetId: "GCM-H1-BD", hubCode: "GCM-H1", county: "Grand Cape Mount", equipCode: "BD", equipment: "Bulldozer", gsaCode: null, operator: "Jerry Wowah" },
  { assetId: "GCM-H1-BH", hubCode: "GCM-H1", county: "Grand Cape Mount", equipCode: "BH", equipment: "Backhoe", gsaCode: null, operator: "Unassigned" },
  { assetId: "GCM-H1-CP", hubCode: "GCM-H1", county: "Grand Cape Mount", equipCode: "CP", equipment: "Compactor", gsaCode: null, operator: "Prince Kerkulah" },
  { assetId: "GCM-H1-DT1", hubCode: "GCM-H1", county: "Grand Cape Mount", equipCode: "DT1", equipment: "Dump Truck 1", gsaCode: null, operator: "Miatta T. Fahnbulleh" },
  { assetId: "GCM-H1-DT2", hubCode: "GCM-H1", county: "Grand Cape Mount", equipCode: "DT2", equipment: "Dump Truck 2", gsaCode: null, operator: "Haji S. Roger" },
  { assetId: "GCM-H1-DT3", hubCode: "GCM-H1", county: "Grand Cape Mount", equipCode: "DT3", equipment: "Dump Truck 3", gsaCode: null, operator: "Cecelia L. Minnie" },
  { assetId: "GCM-H1-DT4", hubCode: "GCM-H1", county: "Grand Cape Mount", equipCode: "DT4", equipment: "Dump Truck 4", gsaCode: null, operator: "Varney Kamara" },
  { assetId: "GCM-H1-EX", hubCode: "GCM-H1", county: "Grand Cape Mount", equipCode: "EX", equipment: "Excavator", gsaCode: null, operator: "Darlington Wotoe" },
  { assetId: "GCM-H1-FL", hubCode: "GCM-H1", county: "Grand Cape Mount", equipCode: "FL", equipment: "Front-End Loader", gsaCode: null, operator: "Blama Kamara" },
  { assetId: "GCM-H1-FT", hubCode: "GCM-H1", county: "Grand Cape Mount", equipCode: "FT", equipment: "Fuel Tanker", gsaCode: null, operator: "Mohammed Jalloh" },
  { assetId: "GCM-H1-LB", hubCode: "GCM-H1", county: "Grand Cape Mount", equipCode: "LB", equipment: "Low Bed Trailer", gsaCode: null, operator: "Mohammed Sesay" },
  { assetId: "GCM-H1-MG", hubCode: "GCM-H1", county: "Grand Cape Mount", equipCode: "MG", equipment: "Motor Grader", gsaCode: null, operator: "Unassigned" },
  { assetId: "GCM-H1-ST", hubCode: "GCM-H1", county: "Grand Cape Mount", equipCode: "ST", equipment: "Service Truck", gsaCode: null, operator: "James F. Garmay" },
  { assetId: "GCM-H1-WT", hubCode: "GCM-H1", county: "Grand Cape Mount", equipCode: "WT", equipment: "Water Tanker", gsaCode: null, operator: "Benjamin W. Gaye" },

  // Grand Gedeh (GGD-H1)
  { assetId: "GGD-H1-BD", hubCode: "GGD-H1", county: "Grand Gedeh", equipCode: "BD", equipment: "Bulldozer", gsaCode: "GSA-058-MPW-YM-09-GG-1", operator: "Joseph Quayee" },
  { assetId: "GGD-H1-BH", hubCode: "GGD-H1", county: "Grand Gedeh", equipCode: "BH", equipment: "Backhoe", gsaCode: "GSA-211-MPW-YM-07-GG-1", operator: "Unassigned" },
  { assetId: "GGD-H1-CP", hubCode: "GGD-H1", county: "Grand Gedeh", equipCode: "CP", equipment: "Compactor", gsaCode: "GSA-208-MPW-YM-05-GG-1", operator: "Unassigned" },
  { assetId: "GGD-H1-DT1", hubCode: "GGD-H1", county: "Grand Gedeh", equipCode: "DT1", equipment: "Dump Truck 1", gsaCode: "GSA-207-MPW-YM-01-GG-1", operator: "Daniel Kollie" },
  { assetId: "GGD-H1-DT2", hubCode: "GGD-H1", county: "Grand Gedeh", equipCode: "DT2", equipment: "Dump Truck 2", gsaCode: "GSA-206-MPW-YM-01-GG-2", operator: "Hamilton Saywon" },
  { assetId: "GGD-H1-DT3", hubCode: "GGD-H1", county: "Grand Gedeh", equipCode: "DT3", equipment: "Dump Truck 3", gsaCode: null, operator: "Standley Doerue" },
  { assetId: "GGD-H1-DT4", hubCode: "GGD-H1", county: "Grand Gedeh", equipCode: "DT4", equipment: "Dump Truck 4", gsaCode: null, operator: "Morris S. Bedell" },
  { assetId: "GGD-H1-EX", hubCode: "GGD-H1", county: "Grand Gedeh", equipCode: "EX", equipment: "Excavator", gsaCode: "GSA-091-MPW-YM-06-GG-1", operator: "Kingston K. Sahyee" },
  { assetId: "GGD-H1-FL", hubCode: "GGD-H1", county: "Grand Gedeh", equipCode: "FL", equipment: "Front-End Loader", gsaCode: "GSA-222-MPW-YM-09-GG-2", operator: "Bill J Brown" },
  { assetId: "GGD-H1-FT", hubCode: "GGD-H1", county: "Grand Gedeh", equipCode: "FT", equipment: "Fuel Tanker", gsaCode: "GSA-019-MPW-YM-08-GG-1", operator: "Prince Doe" },
  { assetId: "GGD-H1-LB", hubCode: "GGD-H1", county: "Grand Gedeh", equipCode: "LB", equipment: "Low Bed Trailer", gsaCode: "GSA-209-MPW-YM-02-GG-1", operator: "Lasssana Weah" },
  { assetId: "GGD-H1-MG", hubCode: "GGD-H1", county: "Grand Gedeh", equipCode: "MG", equipment: "Motor Grader", gsaCode: "GSA-210-MPW-YM-01-GG-1", operator: "Unassigned" },
  { assetId: "GGD-H1-ST", hubCode: "GGD-H1", county: "Grand Gedeh", equipCode: "ST", equipment: "Service Truck", gsaCode: "GSA-056-MPW-YM-10-GG-1", operator: "Nyonfleh Toweh" },
  { assetId: "GGD-H1-WT", hubCode: "GGD-H1", county: "Grand Gedeh", equipCode: "WT", equipment: "Water Tanker", gsaCode: "GSA-038-MPW-YM-08-GG-2", operator: "Oliver J. Soohn" },

  // Grand Kru (GKR-H1)
  { assetId: "GKR-H1-BD", hubCode: "GKR-H1", county: "Grand Kru", equipCode: "BD", equipment: "Bulldozer", gsaCode: "GSA--MPW-YM09-GK--1", operator: "Henson Boe" },
  { assetId: "GKR-H1-BH", hubCode: "GKR-H1", county: "Grand Kru", equipCode: "BH", equipment: "Backhoe", gsaCode: "GSA-024-MPW-YM-07GK--1", operator: "Unassigned" },
  { assetId: "GKR-H1-CP", hubCode: "GKR-H1", county: "Grand Kru", equipCode: "CP", equipment: "Compactor", gsaCode: "GSA-156-MPW-YM-05-GK-1", operator: "Musa Fofana" },
  { assetId: "GKR-H1-DT1", hubCode: "GKR-H1", county: "Grand Kru", equipCode: "DT1", equipment: "Dump Truck 1", gsaCode: "GSA-155-MPW-YM-01-GK-1", operator: "Solomon Weah" },
  { assetId: "GKR-H1-DT2", hubCode: "GKR-H1", county: "Grand Kru", equipCode: "DT2", equipment: "Dump Truck 2", gsaCode: "GSA-213-MPW-YM-10-GK-2", operator: "Emmanuel Massiquoi" },
  { assetId: "GKR-H1-DT3", hubCode: "GKR-H1", county: "Grand Kru", equipCode: "DT3", equipment: "Dump Truck 3", gsaCode: "GSA-214-MPW-YM-01-GK-3", operator: "Fred D. Copeland" },
  { assetId: "GKR-H1-DT4", hubCode: "GKR-H1", county: "Grand Kru", equipCode: "DT4", equipment: "Dump Truck 4", gsaCode: "GSA-215-MPW-YM-01-GK-4", operator: "Jerry F. Nyemah" },
  { assetId: "GKR-H1-EX", hubCode: "GKR-H1", county: "Grand Kru", equipCode: "EX", equipment: "Excavator", gsaCode: "GSA-084-MPW-YM-06-GK-1", operator: "Sekou Jabateh" },
  { assetId: "GKR-H1-FL", hubCode: "GKR-H1", county: "Grand Kru", equipCode: "FL", equipment: "Front-End Loader", gsaCode: "GSA-079-MPW-YM-09-GK-2", operator: "Christian Merriah" },
  { assetId: "GKR-H1-FT", hubCode: "GKR-H1", county: "Grand Kru", equipCode: "FT", equipment: "Fuel Tanker", gsaCode: "GSA-011-MPW-YM-08-GK-1", operator: "Daniel D. Hne" },
  { assetId: "GKR-H1-LB", hubCode: "GKR-H1", county: "Grand Kru", equipCode: "LB", equipment: "Low Bed Trailer", gsaCode: "GSA-157-MPW-YM-02-GK-1", operator: "Mohammed Trawally" },
  { assetId: "GKR-H1-MG", hubCode: "GKR-H1", county: "Grand Kru", equipCode: "MG", equipment: "Motor Grader", gsaCode: "GSA-154-MPW-YM-03-GK-1", operator: "Nepoleon Wilson" },
  { assetId: "GKR-H1-ST", hubCode: "GKR-H1", county: "Grand Kru", equipCode: "ST", equipment: "Service Truck", gsaCode: "GSA-052-MPW-YM-10GK--1", operator: "James B. Toby" },
  { assetId: "GKR-H1-WT", hubCode: "GKR-H1", county: "Grand Kru", equipCode: "WT", equipment: "Water Tanker", gsaCode: "GSA-023-MPW-YM-08-GK-2", operator: "Joseph N. Howard" },

  // Lofa (LOF-H1 & LOF-H2)
  { assetId: "LOF-H1-BD", hubCode: "LOF-H1", county: "Lofa", equipCode: "BD", equipment: "Bulldozer", gsaCode: "GSA-070-MPW-YM-09-LF-1", operator: "Fallah Dokpa" },
  { assetId: "LOF-H2-BD", hubCode: "LOF-H2", county: "Lofa", equipCode: "BD", equipment: "Bulldozer", gsaCode: "GSA-071-MPW-YM-09-LF-2", operator: "Joseph Kotio" },
  { assetId: "LOF-H1-BH", hubCode: "LOF-H1", county: "Lofa", equipCode: "BH", equipment: "Backhoe", gsaCode: "GSA-188-MPW-YM-07-LF-1", operator: "Philip Kamara" },
  { assetId: "LOF-H2-BH", hubCode: "LOF-H2", county: "Lofa", equipCode: "BH", equipment: "Backhoe", gsaCode: "GSA-187-MPW-YM-07-LF-2", operator: "S. Benson Taykeh" },
  { assetId: "LOF-H1-CP", hubCode: "LOF-H1", county: "Lofa", equipCode: "CP", equipment: "Compactor", gsaCode: "GSA-178-MPW-YM-05-LF-1", operator: "George Gbarlea" },
  { assetId: "LOF-H2-CP", hubCode: "LOF-H2", county: "Lofa", equipCode: "CP", equipment: "Compactor", gsaCode: "GSA-179-MPW-YM-05-LF-2", operator: "Allen Kollie" },
  { assetId: "LOF-H1-DT1", hubCode: "LOF-H1", county: "Lofa", equipCode: "DT1", equipment: "Dump Truck 1", gsaCode: "GSA-180-MPW-YM-01-LF-1", operator: "Lackay Freeman" },
  { assetId: "LOF-H2-DT1", hubCode: "LOF-H2", county: "Lofa", equipCode: "DT1", equipment: "Dump Truck 1", gsaCode: "GSA-257-MPW-YM-01-LF-8", operator: "Sekou Kamara" },
  { assetId: "LOF-H1-DT2", hubCode: "LOF-H1", county: "Lofa", equipCode: "DT2", equipment: "Dump Truck 2", gsaCode: "GSA-181-MPW-YM-01-LF-2", operator: "Kollie Yarpazuo" },
  { assetId: "LOF-H2-DT2", hubCode: "LOF-H2", county: "Lofa", equipCode: "DT2", equipment: "Dump Truck 2", gsaCode: "GSA-184-MPW-YM-01-LF-5", operator: "Fayiah Davis" },
  { assetId: "LOF-H1-DT3", hubCode: "LOF-H1", county: "Lofa", equipCode: "DT3", equipment: "Dump Truck 3", gsaCode: "GSA-182-MPW-YM-01-LF-3", operator: "Wolobah G. Zaza" },
  { assetId: "LOF-H2-DT3", hubCode: "LOF-H2", county: "Lofa", equipCode: "DT3", equipment: "Dump Truck 3", gsaCode: "GSA-235-MPW-YM-01-LF-6", operator: "Daniel Fayiah" },
  { assetId: "LOF-H1-DT4", hubCode: "LOF-H1", county: "Lofa", equipCode: "DT4", equipment: "Dump Truck 4", gsaCode: "GSA-183-MPW-YM-01-LF-4", operator: "Micheal Goffa" },
  { assetId: "LOF-H2-DT4", hubCode: "LOF-H2", county: "Lofa", equipCode: "DT4", equipment: "Dump Truck 4", gsaCode: "GSA-236-MPW-YM-01-LF-7", operator: "Papa M. Kollie" },
  { assetId: "LOF-H1-EX", hubCode: "LOF-H1", county: "Lofa", equipCode: "EX", equipment: "Excavator", gsaCode: "GSA-078-MPW-YM-06-LF-1", operator: "Lasana M. Kanneh" },
  { assetId: "LOF-H2-EX", hubCode: "LOF-H2", county: "Lofa", equipCode: "EX", equipment: "Excavator", gsaCode: "GSA-080-MPW-YM-06-LF-2", operator: "Isaac A. Tamba Jr." },
  { assetId: "LOF-H1-FL", hubCode: "LOF-H1", county: "Lofa", equipCode: "FL", equipment: "Front-End Loader", gsaCode: "GSA-224-MPW-YM-09-LF-3", operator: "Mao K. Farkollie" },
  { assetId: "LOF-H2-FL", hubCode: "LOF-H2", county: "Lofa", equipCode: "FL", equipment: "Front-End Loader", gsaCode: "GSA-231-MPW-YM-09-LF-4", operator: "Joseph P. Jackson" },
  { assetId: "LOF-H1-FT", hubCode: "LOF-H1", county: "Lofa", equipCode: "FT", equipment: "Fuel Tanker", gsaCode: "GSA-014-MPW-YM-08-LF-1", operator: "Tamba Sondo" },
  { assetId: "LOF-H2-FT", hubCode: "LOF-H2", county: "Lofa", equipCode: "FT", equipment: "Fuel Tanker", gsaCode: "GSA-015-MPW-YM-08-LF-2", operator: "James S. Blama" },
  { assetId: "LOF-H1-LB", hubCode: "LOF-H1", county: "Lofa", equipCode: "LB", equipment: "Low Bed Trailer", gsaCode: "GSA-176-MPW-YM-02-LF-1", operator: "David Flomo" },
  { assetId: "LOF-H2-LB", hubCode: "LOF-H2", county: "Lofa", equipCode: "LB", equipment: "Low Bed Trailer", gsaCode: "GSA-177-MPW-YM-02-LF-2", operator: "Moses Oldpa" },
  { assetId: "LOF-H1-MG", hubCode: "LOF-H1", county: "Lofa", equipCode: "MG", equipment: "Motor Grader", gsaCode: "GSA-185-MPW-YM-03-LF-1", operator: "Razak Kromah" },
  { assetId: "LOF-H2-MG", hubCode: "LOF-H2", county: "Lofa", equipCode: "MG", equipment: "Motor Grader", gsaCode: "GSA-186-MPW-YM-03-LF-2", operator: "Mohammed Kamara" },
  { assetId: "LOF-H1-ST", hubCode: "LOF-H1", county: "Lofa", equipCode: "ST", equipment: "Service Truck", gsaCode: "GSA-053-MPW-YM-10-LF-1", operator: "Musa Kamara" },
  { assetId: "LOF-H2-ST", hubCode: "LOF-H2", county: "Lofa", equipCode: "ST", equipment: "Service Truck", gsaCode: "GSA-054-MPW-YM-10-LF-2", operator: "Unassigned" },
  { assetId: "LOF-H1-WT", hubCode: "LOF-H1", county: "Lofa", equipCode: "WT", equipment: "Water Tanker", gsaCode: "GSA-021-MPW-YM-08-LF-3", operator: "G. Mulbah Beyan" },
  { assetId: "LOF-H2-WT", hubCode: "LOF-H2", county: "Lofa", equipCode: "WT", equipment: "Water Tanker", gsaCode: "GSA-022-MPW-YM-08-LF-4", operator: "Evian S. Kamanor" },

  // Margibi (MRG-H1)
  { assetId: "MRG-H1-BD", hubCode: "MRG-H1", county: "Margibi", equipCode: "BD", equipment: "Bulldozer", gsaCode: "GSA-060-MPW-YM-09-MG-1", operator: "Habakkuk Zonoe" },
  { assetId: "MRG-H1-BH", hubCode: "MRG-H1", county: "Margibi", equipCode: "BH", equipment: "Backhoe", gsaCode: "GSA-139-MPW-YM-07-MG-1", operator: "Louesine Yamarh" },
  { assetId: "MRG-H1-CP", hubCode: "MRG-H1", county: "Margibi", equipCode: "CP", equipment: "Compactor", gsaCode: "GSA-142-MPW-YM-05-MG-1", operator: "Obediah S. Farnga" },
  { assetId: "MRG-H1-DT1", hubCode: "MRG-H1", county: "Margibi", equipCode: "DT1", equipment: "Dump Truck 1", gsaCode: "GSA-141-MPW-YM-01-MG-1", operator: "Alphonso Z. Morris" },
  { assetId: "MRG-H1-DT2", hubCode: "MRG-H1", county: "Margibi", equipCode: "DT2", equipment: "Dump Truck 2", gsaCode: "GSA-277-MPW-YM-01-MG-2", operator: "Aaron J. Marlee" },
  { assetId: "MRG-H1-DT3", hubCode: "MRG-H1", county: "Margibi", equipCode: "DT3", equipment: "Dump Truck 3", gsaCode: "GSA-278-MPW-YM-01-MG-3", operator: "Moses F. Kemokai" },
  { assetId: "MRG-H1-DT4", hubCode: "MRG-H1", county: "Margibi", equipCode: "DT4", equipment: "Dump Truck 4", gsaCode: "GSA-279-MPW-YM-01-MG-4", operator: "Prince Partee" },
  { assetId: "MRG-H1-EX", hubCode: "MRG-H1", county: "Margibi", equipCode: "EX", equipment: "Excavator", gsaCode: "GSA-096-MPW-YM-06-MG-1", operator: "Unassigned" },
  { assetId: "MRG-H1-FL", hubCode: "MRG-H1", county: "Margibi", equipCode: "FL", equipment: "Front-End Loader", gsaCode: "GSA-226-MPW-YM-09-MG-2", operator: "Unassigned" },
  { assetId: "MRG-H1-FT", hubCode: "MRG-H1", county: "Margibi", equipCode: "FT", equipment: "Fuel Tanker", gsaCode: "GSA-035-MPW-YM-08-MG-2", operator: "Thomas Quiqui" },
  { assetId: "MRG-H1-LB", hubCode: "MRG-H1", county: "Margibi", equipCode: "LB", equipment: "Low Bed Trailer", gsaCode: "GSA-143-MPW-YM-02-MG-1", operator: "A. Decius Tandian" },
  { assetId: "MRG-H1-MG", hubCode: "MRG-H1", county: "Margibi", equipCode: "MG", equipment: "Motor Grader", gsaCode: "GSA-140-MPW-YM-03-MG-1", operator: "Melvin Cheeks" },
  { assetId: "MRG-H1-ST", hubCode: "MRG-H1", county: "Margibi", equipCode: "ST", equipment: "Service Truck", gsaCode: "GSA-050-MPW-YM-10-MG-1", operator: "J. Ballawayea Weedor" },
  { assetId: "MRG-H1-WT", hubCode: "MRG-H1", county: "Margibi", equipCode: "WT", equipment: "Water Tanker", gsaCode: "GSA-035-MPW-YM-08-MG-2", operator: "Darius K. Morris" },

  // Maryland (MRY-H1)
  { assetId: "MRY-H1-BD", hubCode: "MRY-H1", county: "Maryland", equipCode: "BD", equipment: "Bulldozer", gsaCode: "GSA-059-MPW-YM-09-ML-1", operator: "Noah Dweh" },
  { assetId: "MRY-H1-BH", hubCode: "MRY-H1", county: "Maryland", equipCode: "BH", equipment: "Backhoe", gsaCode: "GSA-148-MPW-YM-07-ML-1", operator: "Unassigned" },
  { assetId: "MRY-H1-CP", hubCode: "MRY-H1", county: "Maryland", equipCode: "CP", equipment: "Compactor", gsaCode: "GSA-146-MPW-YM-05-ML-1", operator: "Hillary Peters" },
  { assetId: "MRY-H1-DT1", hubCode: "MRY-H1", county: "Maryland", equipCode: "DT1", equipment: "Dump Truck 1", gsaCode: "GSA-145-MPW-YM-01-ML-1", operator: "Winston Tarway" },
  { assetId: "MRY-H1-DT2", hubCode: "MRY-H1", county: "Maryland", equipCode: "DT2", equipment: "Dump Truck 2", gsaCode: "GSA-217-MPW-YM-01-ML-2", operator: "Sarah G. Seabo" },
  { assetId: "MRY-H1-DT3", hubCode: "MRY-H1", county: "Maryland", equipCode: "DT3", equipment: "Dump Truck 3", gsaCode: "GSA-218-MPW-YM-01-ML-3", operator: "Abraham F. Musa" },
  { assetId: "MRY-H1-DT4", hubCode: "MRY-H1", county: "Maryland", equipCode: "DT4", equipment: "Dump Truck 4", gsaCode: "GSA-223-MPW-YM-01-ML-4", operator: "Prince Copeland" },
  { assetId: "MRY-H1-EX", hubCode: "MRY-H1", county: "Maryland", equipCode: "EX", equipment: "Excavator", gsaCode: "GSA-090-MPW-YM-06-ML-1", operator: "Davis Wongbay" },
  { assetId: "MRY-H1-FL", hubCode: "MRY-H1", county: "Maryland", equipCode: "FL", equipment: "Front-End Loader", gsaCode: "GSA-216-MPW-YM-09-ML-2", operator: "Unassigned" },
  { assetId: "MRY-H1-FT", hubCode: "MRY-H1", county: "Maryland", equipCode: "FT", equipment: "Fuel Tanker", gsaCode: "GSA-017-MPW-YM-08-ML-1", operator: "Bill F. Kamara" },
  { assetId: "MRY-H1-LB", hubCode: "MRY-H1", county: "Maryland", equipCode: "LB", equipment: "Low Bed Trailer", gsaCode: "GSA-147-MPW-YM-02-ML-1", operator: "Julius Freeman" },
  { assetId: "MRY-H1-MG", hubCode: "MRY-H1", county: "Maryland", equipCode: "MG", equipment: "Motor Grader", gsaCode: "GSA-144-MPW-YM-03-ML-1", operator: "Stephen K. Mensah" },
  { assetId: "MRY-H1-ST", hubCode: "MRY-H1", county: "Maryland", equipCode: "ST", equipment: "Service Truck", gsaCode: "GSA-040-MPW-YM-10-ML-1", operator: "Cyrus Karpeh" },
  { assetId: "MRY-H1-WT", hubCode: "MRY-H1", county: "Maryland", equipCode: "WT", equipment: "Water Tanker", gsaCode: "GSA-037-MPW-YM-08-ML-1", operator: "Mohammed A. Kamara" },

  // Montserrado (MON-H1)
  { assetId: "MON-H1-BD", hubCode: "MON-H1", county: "Montserrado", equipCode: "BD", equipment: "Bulldozer", gsaCode: "GSA-065-MPW-YM-09-MT-1", operator: "Alieu Kamara" },
  { assetId: "MON-H1-BH", hubCode: "MON-H1", county: "Montserrado", equipCode: "BH", equipment: "Backhoe", gsaCode: "GSA-203-MPW-YM-07-MT-1", operator: "Aletha Torjilar" },
  { assetId: "MON-H1-CP", hubCode: "MON-H1", county: "Montserrado", equipCode: "CP", equipment: "Compactor", gsaCode: "GSA-204-MPW-YM-05-MT-1", operator: "Abubakar S.M. Sidibe" },
  { assetId: "MON-H1-DT1", hubCode: "MON-H1", county: "Montserrado", equipCode: "DT1", equipment: "Dump Truck 1", gsaCode: "GSA-252-MPW-YM-01-MT-1", operator: "Allen Suah" },
  { assetId: "MON-H1-DT2", hubCode: "MON-H1", county: "Montserrado", equipCode: "DT2", equipment: "Dump Truck 2", gsaCode: "GSA-251-MPW-YM-01-MT-2", operator: "Tehkon Koffa, Jr." },
  { assetId: "MON-H1-DT3", hubCode: "MON-H1", county: "Montserrado", equipCode: "DT3", equipment: "Dump Truck 3", gsaCode: "GSA-253-MPW-YM-01-MT-3", operator: "Christian King" },
  { assetId: "MON-H1-DT4", hubCode: "MON-H1", county: "Montserrado", equipCode: "DT4", equipment: "Dump Truck 4", gsaCode: "GSA-254-MPW-YM-01-MT-4", operator: "Sarafina B. Sumo" },
  { assetId: "MON-H1-EX", hubCode: "MON-H1", county: "Montserrado", equipCode: "EX", equipment: "Excavator", gsaCode: "GSA-094-MPW-YM-06-MT-1", operator: "Mark T.D. McGill" },
  { assetId: "MON-H1-FL", hubCode: "MON-H1", county: "Montserrado", equipCode: "FL", equipment: "Front-End Loader", gsaCode: "GSA-234-MPW-YM-09-MT-2", operator: "Gofee F. Konneh" },
  { assetId: "MON-H1-FT", hubCode: "MON-H1", county: "Montserrado", equipCode: "FT", equipment: "Fuel Tanker", gsaCode: "GSA-009-MPW-YM-08-MT-1", operator: "Isaac T. Weah" },
  { assetId: "MON-H1-LB", hubCode: "MON-H1", county: "Montserrado", equipCode: "LB", equipment: "Low Bed Trailer", gsaCode: "GSA-205-MPW-YM-02-MT-1", operator: "James T. Duko" },
  { assetId: "MON-H1-MG", hubCode: "MON-H1", county: "Montserrado", equipCode: "MG", equipment: "Motor Grader", gsaCode: "GSA-202-MPW-YM-03-MT-2", operator: "Unassigned" },
  { assetId: "MON-H1-ST", hubCode: "MON-H1", county: "Montserrado", equipCode: "ST", equipment: "Service Truck", gsaCode: "GSA-051-MPW-YM-10-MT-1", operator: "Alexander Williams" },
  { assetId: "MON-H1-WT", hubCode: "MON-H1", county: "Montserrado", equipCode: "WT", equipment: "Water Tanker", gsaCode: "GSA-032-MPW-YM-08-MT-2", operator: "Josiah T. Fockoe" },

  // Nimba (NIM-H1 & NIM-H2)
  { assetId: "NIM-H1-BD", hubCode: "NIM-H1", county: "Nimba", equipCode: "BD", equipment: "Bulldozer", gsaCode: "GSA-062-MPW-YM-09-NB-1", operator: "Arian Carver" },
  { assetId: "NIM-H2-BD", hubCode: "NIM-H2", county: "Nimba", equipCode: "BD", equipment: "Bulldozer", gsaCode: "GSA-072-MPW-YM-09-NB-2", operator: "Meason Bolo Sr." },
  { assetId: "NIM-H1-BH", hubCode: "NIM-H1", county: "Nimba", equipCode: "BH", equipment: "Backhoe", gsaCode: "GSA-193-MPW-YM-07-NB-1", operator: "Unassigned" },
  { assetId: "NIM-H2-BH", hubCode: "NIM-H2", county: "Nimba", equipCode: "BH", equipment: "Backhoe", gsaCode: "GSA-192-MPW-YM-07-NB-2", operator: "Unassigned" },
  { assetId: "NIM-H1-CP", hubCode: "NIM-H1", county: "Nimba", equipCode: "CP", equipment: "Compactor", gsaCode: "GSA-199-MPW-YM-05-NB-1", operator: "Jerino Gweh" },
  { assetId: "NIM-H2-CP", hubCode: "NIM-H2", county: "Nimba", equipCode: "CP", equipment: "Compactor", gsaCode: "GSA-200-MPW-YM-05-NB-3", operator: "Odarkpah Saye" },
  { assetId: "NIM-H1-DT1", hubCode: "NIM-H1", county: "Nimba", equipCode: "DT1", equipment: "Dump Truck 1", gsaCode: "GSA-196-MPW-YM-01-NB-1", operator: "Zito G. Yealo" },
  { assetId: "NIM-H2-DT1", hubCode: "NIM-H2", county: "Nimba", equipCode: "DT1", equipment: "Dump Truck 1", gsaCode: "GSA-245-MPW-YM-01-NB-5", operator: "Rancy T. Teah" },
  { assetId: "NIM-H1-DT2", hubCode: "NIM-H1", county: "Nimba", equipCode: "DT2", equipment: "Dump Truck 2", gsaCode: "GSA-197-MPW-YM-01-NB-2", operator: "Aldolphus M. Teamah" },
  { assetId: "NIM-H2-DT2", hubCode: "NIM-H2", county: "Nimba", equipCode: "DT2", equipment: "Dump Truck 2", gsaCode: "GSA-248-MPW-YM-01-NB-6", operator: "Aaron Suah" },
  { assetId: "NIM-H1-DT3", hubCode: "NIM-H1", county: "Nimba", equipCode: "DT3", equipment: "Dump Truck 3", gsaCode: "GSA-198-MPW-YM-01-NB-3", operator: "Helena K. Gonyeah" },
  { assetId: "NIM-H2-DT3", hubCode: "NIM-H2", county: "Nimba", equipCode: "DT3", equipment: "Dump Truck 3", gsaCode: "GSA-249-MPW-YM-01-NB-7", operator: "Richard Yeanay" },
  { assetId: "NIM-H1-DT4", hubCode: "NIM-H1", county: "Nimba", equipCode: "DT4", equipment: "Dump Truck 4", gsaCode: "GSA-244-MPW-YM-01-NB-4", operator: "Austin Moore" },
  { assetId: "NIM-H2-DT4", hubCode: "NIM-H2", county: "Nimba", equipCode: "DT4", equipment: "Dump Truck 4", gsaCode: "GSA-255-MPW-YM-01-NB-8", operator: "Nelson Teah" },
  { assetId: "NIM-H1-EX", hubCode: "NIM-H1", county: "Nimba", equipCode: "EX", equipment: "Excavator", gsaCode: "GSA-085-MPW-YM-06-NB-1", operator: "Jennifer P. Dahn" },
  { assetId: "NIM-H2-EX", hubCode: "NIM-H2", county: "Nimba", equipCode: "EX", equipment: "Excavator", gsaCode: "GSA-072-MPW-YM-02-NB-2", operator: "Cynthia Maih" },
  { assetId: "NIM-H1-FL", hubCode: "NIM-H1", county: "Nimba", equipCode: "FL", equipment: "Front-End Loader", gsaCode: "GSA-228-MPW-YM-09-NB-3", operator: "Chris Z. Zota" },
  { assetId: "NIM-H2-FL", hubCode: "NIM-H2", county: "Nimba", equipCode: "FL", equipment: "Front-End Loader", gsaCode: "GSA-230-MPW-YM-09-NB-4", operator: "Emmanuel Paye" },
  { assetId: "NIM-H1-FT", hubCode: "NIM-H1", county: "Nimba", equipCode: "FT", equipment: "Fuel Tanker", gsaCode: "GSA-044-MPW-YM-08-NB-1", operator: "Mohammed Kanneh" },
  { assetId: "NIM-H2-FT", hubCode: "NIM-H2", county: "Nimba", equipCode: "FT", equipment: "Fuel Tanker", gsaCode: "GSA-008-MPW-YM-08-NB-2", operator: "Nathaniel Kompia" },
  { assetId: "NIM-H1-LB", hubCode: "NIM-H1", county: "Nimba", equipCode: "LB", equipment: "Low Bed Trailer", gsaCode: "GSA-069-MPW-YM-02-NB-1", operator: "Gaye Weheyee" },
  { assetId: "NIM-H2-LB", hubCode: "NIM-H2", county: "Nimba", equipCode: "LB", equipment: "Low Bed Trailer", gsaCode: "GSA-191-MPW-YM-02-NB-2", operator: "Mohammed Kamara" },
  { assetId: "NIM-H1-MG", hubCode: "NIM-H1", county: "Nimba", equipCode: "MG", equipment: "Motor Grader", gsaCode: "GSA-019-MPW-YM-03-NB-1", operator: "Samuel Luanpia" },
  { assetId: "NIM-H2-MG", hubCode: "NIM-H2", county: "Nimba", equipCode: "MG", equipment: "Motor Grader", gsaCode: "GSA-195-MPW-YM-03-NB-2", operator: "Anthony D. Menor" },
  { assetId: "NIM-H1-ST", hubCode: "NIM-H1", county: "Nimba", equipCode: "ST", equipment: "Service Truck", gsaCode: "GSA-049-MPW-YM-10-NB-1", operator: "D. Weah harmon" },
  { assetId: "NIM-H2-ST", hubCode: "NIM-H2", county: "Nimba", equipCode: "ST", equipment: "Service Truck", gsaCode: "GSA-045-MPW-YM-10-NB-2", operator: "Dashe Gbamo" },
  { assetId: "NIM-H1-WT", hubCode: "NIM-H1", county: "Nimba", equipCode: "WT", equipment: "Water Tanker", gsaCode: "GSA-025-MPW-YM-08-NB-4", operator: "Varney Johnson" },
  { assetId: "NIM-H2-WT", hubCode: "NIM-H2", county: "Nimba", equipCode: "WT", equipment: "Water Tanker", gsaCode: "GSA-013-MPW-YM-08-NB-3", operator: "Bill Z. Diakpo" },

  // River Gee (RGE-H1)
  { assetId: "RGE-H1-BD", hubCode: "RGE-H1", county: "River Gee", equipCode: "BD", equipment: "Bulldozer", gsaCode: "GSA-075-MPW-YM-09-RG-1", operator: "Tito Kwiah" },
  { assetId: "RGE-H1-BH", hubCode: "RGE-H1", county: "River Gee", equipCode: "BH", equipment: "Backhoe", gsaCode: "GSA-130-MPW-YM-07-RG-1", operator: "Unassigned" },
  { assetId: "RGE-H1-CP", hubCode: "RGE-H1", county: "River Gee", equipCode: "CP", equipment: "Compactor", gsaCode: "GSA-128-MPW-YM-05-RG-1", operator: "Prince S. Toe" },
  { assetId: "RGE-H1-DT1", hubCode: "RGE-H1", county: "River Gee", equipCode: "DT1", equipment: "Dump Truck 1", gsaCode: "GSA-125-MPW-YM-01-RG-1", operator: "J. Nyeswah Pah" },
  { assetId: "RGE-H1-DT2", hubCode: "RGE-H1", county: "River Gee", equipCode: "DT2", equipment: "Dump Truck 2", gsaCode: "GSA-220-MPW-YM-01-RG-2", operator: "William Toe" },
  { assetId: "RGE-H1-DT3", hubCode: "RGE-H1", county: "River Gee", equipCode: "DT3", equipment: "Dump Truck 3", gsaCode: "GSA-221-MPW-YM-01-RG-3", operator: "Blessing Twallay" },
  { assetId: "RGE-H1-DT4", hubCode: "RGE-H1", county: "River Gee", equipCode: "DT4", equipment: "Dump Truck 4", gsaCode: "GSA-222-MPW-YM-01-RG-4", operator: "Suku Wesseh" },
  { assetId: "RGE-H1-EX", hubCode: "RGE-H1", county: "River Gee", equipCode: "EX", equipment: "Excavator", gsaCode: "GSA-127-MPW-YM-06-RG-1", operator: "Steven Wamah" },
  { assetId: "RGE-H1-FL", hubCode: "RGE-H1", county: "River Gee", equipCode: "FL", equipment: "Front-End Loader", gsaCode: "GSA-219-MPW-YM-09-RG-2", operator: "Jarpah Jackson" },
  { assetId: "RGE-H1-FT", hubCode: "RGE-H1", county: "River Gee", equipCode: "FT", equipment: "Fuel Tanker", gsaCode: "GSA-012-MPW-YM-08-RG-2", operator: "Julius Saylee" },
  { assetId: "RGE-H1-LB", hubCode: "RGE-H1", county: "River Gee", equipCode: "LB", equipment: "Low Bed Trailer", gsaCode: "GSA-129-MPW-YM-02-RG-1", operator: "Abu Kamara" },
  { assetId: "RGE-H1-MG", hubCode: "RGE-H1", county: "River Gee", equipCode: "MG", equipment: "Motor Grader", gsaCode: "GSA-126-MPW-YM-03-RG-1", operator: "Morris Kor" },
  { assetId: "RGE-H1-ST", hubCode: "RGE-H1", county: "River Gee", equipCode: "ST", equipment: "Service Truck", gsaCode: "GSA-005-MPW-YM-10-RG-1", operator: "Unassigned" },
  { assetId: "RGE-H1-WT", hubCode: "RGE-H1", county: "River Gee", equipCode: "WT", equipment: "Water Tanker", gsaCode: "GSA-020-MPW-YM-08-RG-2", operator: "Nathaniel Bodior" },

  // Rivercess (RVC-H1)
  { assetId: "RVC-H1-BD", hubCode: "RVC-H1", county: "Rivercess", equipCode: "BD", equipment: "Bulldozer", gsaCode: "076-MPW-YM-09-RC-1", operator: "Nathaniel Johnson" },
  { assetId: "RVC-H1-BH", hubCode: "RVC-H1", county: "Rivercess", equipCode: "BH", equipment: "Backhoe", gsaCode: "162-MPW-07-RC-1", operator: "Emmanuel S.Gannah" },
  { assetId: "RVC-H1-CP", hubCode: "RVC-H1", county: "Rivercess", equipCode: "CP", equipment: "Compactor", gsaCode: "161-MPW-05-RC-1", operator: "Linda G. David" },
  { assetId: "RVC-H1-DT1", hubCode: "RVC-H1", county: "Rivercess", equipCode: "DT1", equipment: "Dump Truck 1", gsaCode: "164-MPW-01-RC-2", operator: "Milton Addy" },
  { assetId: "RVC-H1-DT2", hubCode: "RVC-H1", county: "Rivercess", equipCode: "DT2", equipment: "Dump Truck 2", gsaCode: "165-MPW-01-RC-1", operator: "Meshael S. Dewhen" },
  { assetId: "RVC-H1-DT3", hubCode: "RVC-H1", county: "Rivercess", equipCode: "DT3", equipment: "Dump Truck 3", gsaCode: "246-MPW-01-RC-3", operator: "Abraham Kamara" },
  { assetId: "RVC-H1-DT4", hubCode: "RVC-H1", county: "Rivercess", equipCode: "DT4", equipment: "Dump Truck 4", gsaCode: "261-MPW-01-RC-4", operator: "Abraham Kamara" },
  { assetId: "RVC-H1-EX", hubCode: "RVC-H1", county: "Rivercess", equipCode: "EX", equipment: "Excavator", gsaCode: "082-MPW-YM-06-RC-1", operator: "Emmanuel Kelezee" },
  { assetId: "RVC-H1-FL", hubCode: "RVC-H1", county: "Rivercess", equipCode: "FL", equipment: "Front-End Loader", gsaCode: "202-MPW-YM-09-RC-2", operator: "Bobby S. Joe" },
  { assetId: "RVC-H1-FT", hubCode: "RVC-H1", county: "Rivercess", equipCode: "FT", equipment: "Fuel Tanker", gsaCode: "005-MPW-YM-08-RC-1", operator: "Junius D. Kotokpo" },
  { assetId: "RVC-H1-LB", hubCode: "RVC-H1", county: "Rivercess", equipCode: "LB", equipment: "Low Bed Trailer", gsaCode: "063-MPW-02-RC-1", operator: "Albert Logan" },
  { assetId: "RVC-H1-MG", hubCode: "RVC-H1", county: "Rivercess", equipCode: "MG", equipment: "Motor Grader", gsaCode: "166-MPW-03-RC-1", operator: "Daddyboy Dormah" },
  { assetId: "RVC-H1-ST", hubCode: "RVC-H1", county: "Rivercess", equipCode: "ST", equipment: "Service Truck", gsaCode: "047-MPW10--RC-1", operator: "Dore Lah" },
  { assetId: "RVC-H1-WT", hubCode: "RVC-H1", county: "Rivercess", equipCode: "WT", equipment: "Water Tanker", gsaCode: "029-MPW-YM-08-RC-2", operator: "Emmanuel Willie" },

  // Sinoe (SIN-H1)
  { assetId: "SIN-H1-BD", hubCode: "SIN-H1", county: "Sinoe", equipCode: "BD", equipment: "Bulldozer", gsaCode: "GSA-077-MPW-YM-09-SN-1", operator: "Cyrus Quiah" },
  { assetId: "SIN-H1-BH", hubCode: "SIN-H1", county: "Sinoe", equipCode: "BH", equipment: "Backhoe", gsaCode: "GSA-150-MPW-YM-07-SN-1", operator: "Unassigned" },
  { assetId: "SIN-H1-CP", hubCode: "SIN-H1", county: "Sinoe", equipCode: "CP", equipment: "Compactor", gsaCode: "SR-12B6", operator: "Emma Tobey" },
  { assetId: "SIN-H1-DT1", hubCode: "SIN-H1", county: "Sinoe", equipCode: "DT1", equipment: "Dump Truck 1", gsaCode: "GSA-152-MPW-YM-01-SN-1", operator: "Oneco B. Solo" },
  { assetId: "SIN-H1-DT2", hubCode: "SIN-H1", county: "Sinoe", equipCode: "DT2", equipment: "Dump Truck 2", gsaCode: "GSA-153-MPW-YM-01-SN-2", operator: "Richard Noah" },
  { assetId: "SIN-H1-DT3", hubCode: "SIN-H1", county: "Sinoe", equipCode: "DT3", equipment: "Dump Truck 3", gsaCode: "GSA-262-MPW-YM-01-SN-3", operator: "Stanley Bolue" },
  { assetId: "SIN-H1-DT4", hubCode: "SIN-H1", county: "Sinoe", equipCode: "DT4", equipment: "Dump Truck 4", gsaCode: "GSA-263-MPW-YM-01-SN-4", operator: "Unassigned" },
  { assetId: "SIN-H1-EX", hubCode: "SIN-H1", county: "Sinoe", equipCode: "EX", equipment: "Excavator", gsaCode: "GSA-081-MPW-YM-06-SN-1", operator: "Elijah Behdioh" },
  { assetId: "SIN-H1-FL", hubCode: "SIN-H1", county: "Sinoe", equipCode: "FL", equipment: "Front-End Loader", gsaCode: "GSA-229-MPW-YM-09-SN-2", operator: "Sylvester C. Sargbeh" },
  { assetId: "SIN-H1-FT", hubCode: "SIN-H1", county: "Sinoe", equipCode: "FT", equipment: "Fuel Tanker", gsaCode: "GSA-010-MPW-YM-08-SN-1", operator: "S. Thomas Kpao" },
  { assetId: "SIN-H1-LB", hubCode: "SIN-H1", county: "Sinoe", equipCode: "LB", equipment: "Low Bed Trailer", gsaCode: "GSA-151-MPW-YM-02-SN-1", operator: "Unassigned" },
  { assetId: "SIN-H1-MG", hubCode: "SIN-H1", county: "Sinoe", equipCode: "MG", equipment: "Motor Grader", gsaCode: "GSA-149-MPW-YM-03-SN-1", operator: "Unassigned" },
  { assetId: "SIN-H1-ST", hubCode: "SIN-H1", county: "Sinoe", equipCode: "ST", equipment: "Service Truck", gsaCode: "GSA-097-MPW-YM-10-SN-1", operator: "Marcus Kermue" },
  { assetId: "SIN-H1-TH", hubCode: "SIN-H1", county: "Sinoe", equipCode: "TH", equipment: "Tractor Head", gsaCode: null, operator: "Unassigned" },
  { assetId: "SIN-H1-WT", hubCode: "SIN-H1", county: "Sinoe", equipCode: "WT", equipment: "Water Tanker", gsaCode: "GSA-027-MPW-YM-08-SN-2", operator: "Roland Saydee" },
];

async function cleanupLegacyNullRows() {
  const legacyEquipment = await prisma.equipment.findMany({
    where: { assetId: null },
    select: { id: true },
  });

  if (legacyEquipment.length > 0) {
    const legacyEquipIds = legacyEquipment.map((e) => e.id);
    await prisma.fuelLog.deleteMany({ where: { equipmentId: { in: legacyEquipIds } } });
    await prisma.oilLubricantLog.deleteMany({ where: { equipmentId: { in: legacyEquipIds } } });
    await prisma.equipment.deleteMany({ where: { id: { in: legacyEquipIds } } });
  }

  const legacyHubs = await prisma.hub.findMany({
    where: { code: null },
    select: { id: true },
  });

  if (legacyHubs.length > 0) {
    const legacyHubIds = legacyHubs.map((h) => h.id);
    const legacyReports = await prisma.dailyReport.findMany({
      where: { hubId: { in: legacyHubIds } },
      select: { id: true },
    });
    const legacyReportIds = legacyReports.map((r) => r.id);

    if (legacyReportIds.length > 0) {
      await prisma.fuelLog.deleteMany({ where: { dailyReportId: { in: legacyReportIds } } });
      await prisma.oilLubricantLog.deleteMany({ where: { dailyReportId: { in: legacyReportIds } } });
      await prisma.roadWorkLog.deleteMany({ where: { dailyReportId: { in: legacyReportIds } } });
      await prisma.dailyReport.deleteMany({ where: { id: { in: legacyReportIds } } });
    }

    await prisma.fuelStockLog.deleteMany({ where: { hubId: { in: legacyHubIds } } });
    await prisma.equipment.deleteMany({ where: { hubId: { in: legacyHubIds } } });
    await prisma.user.updateMany({
      where: { hubId: { in: legacyHubIds } },
      data: { hubId: null },
    });
    await prisma.hub.deleteMany({ where: { id: { in: legacyHubIds } } });
  }
}

async function main() {
  await cleanupLegacyNullRows();

  const defaultHash = await bcrypt.hash("SPPCC@2026", 10);

  const adminUser = await prisma.user.upsert({
    where: { username: "admin" },
    update: { fullName: "SPPCC Central Command Admin", role: "ADMIN" },
    create: {
      username: "admin",
      passwordHash: defaultHash,
      fullName: "SPPCC Central Command Admin",
      role: "ADMIN",
      hubId: null,
    },
  });

  const hubCodeToId = new Map<string, string>();
  const roadLogsByHubCode = new Map<string, RoadWorkSeedRow[]>();

  for (const r of ROAD_WORK_LOGS) {
    const existingList = roadLogsByHubCode.get(r.hubCode) || [];
    existingList.push(r);
    roadLogsByHubCode.set(r.hubCode, existingList);
  }

  for (const h of HUBS) {
    const existing = await prisma.hub.findUnique({ where: { code: h.code } });
    const hub = await prisma.hub.upsert({
      where: { code: h.code },
      update: {
        name: h.name,
        county: h.county,
        location: h.location,
        fuelStockLiters: h.initialStockL,
        fuelTankerCapacityL: h.tankerCapacityL,
        lowStockThresholdL: h.lowStockThresholdL,
        avgDailyFuelBurnL: h.avgDailyBurnL,
      },
      create: {
        code: h.code,
        name: h.name,
        county: h.county,
        location: h.location,
        fuelStockLiters: h.initialStockL,
        fuelTankerCapacityL: h.tankerCapacityL,
        lowStockThresholdL: h.lowStockThresholdL,
        avgDailyFuelBurnL: h.avgDailyBurnL,
      },
    });

    hubCodeToId.set(h.hubCode, hub.id);

    if (!existing) {
      await prisma.fuelStockLog.create({
        data: {
          hubId: hub.id,
          entryType: "TANKER_TOPUP",
          deltaLiters: h.tankerCapacityL,
          balanceAfterLiters: h.tankerCapacityL,
          tankerRef: `INIT-${h.hubCode}`,
          notes: `Initial fuel allocation as of ${REPORT_DATE} for ${h.name} (${h.county})`,
        },
      });
    }

    const hubUser = await prisma.user.upsert({
      where: { username: h.accountUsername },
      update: {
        fullName: `${h.name} Coordinator`,
        role: "HUB_USER",
        hubId: hub.id,
      },
      create: {
        username: h.accountUsername,
        passwordHash: defaultHash,
        fullName: `${h.name} Coordinator`,
        role: "HUB_USER",
        hubId: hub.id,
      },
    });

    const hubRoadLogs = roadLogsByHubCode.get(h.hubCode) || [];
    const existingReport = await prisma.dailyReport.findUnique({
      where: {
        hubId_reportDate: {
          hubId: hub.id,
          reportDate: REPORT_DATE,
        },
      },
    });

    if (existingReport) {
      await prisma.roadWorkLog.deleteMany({ where: { dailyReportId: existingReport.id } });
      await prisma.dailyReport.update({
        where: { id: existingReport.id },
        data: {
          submittedById: hubUser.id || adminUser.id,
          status: h.reportStatus,
          hubDepotDieselOpeningL: h.tankerCapacityL,
          hubDepotDieselReceivedL: 0,
          hubDepotDieselClosingL: h.initialStockL,
          remarks: h.remarks,
          roadWorkLogs: {
            create: hubRoadLogs.map((rl) => ({
              corridorName: rl.corridorName,
              activityType: rl.activityType,
              kmCompleted: rl.kmCompleted,
              notes: rl.notes,
            })),
          },
        },
      });
    } else {
      await prisma.dailyReport.create({
        data: {
          hubId: hub.id,
          reportDate: REPORT_DATE,
          submittedById: hubUser.id || adminUser.id,
          status: h.reportStatus,
          hubDepotDieselOpeningL: h.tankerCapacityL,
          hubDepotDieselReceivedL: 0,
          hubDepotDieselClosingL: h.initialStockL,
          remarks: h.remarks,
          roadWorkLogs: {
            create: hubRoadLogs.map((rl) => ({
              corridorName: rl.corridorName,
              activityType: rl.activityType,
              kmCompleted: rl.kmCompleted,
              notes: rl.notes,
            })),
          },
        },
      });
    }
  }

  for (const item of FLEET_ROSTER) {
    const hubId = hubCodeToId.get(item.hubCode);
    if (!hubId) {
      throw new Error(`Unmapped hubCode ${item.hubCode} on asset ${item.assetId}`);
    }

    await prisma.equipment.upsert({
      where: { assetId: item.assetId },
      update: {
        equipCode: item.equipCode,
        name: item.equipment,
        model: `${item.equipCode} — ${item.equipment}`,
        gsaCode: item.gsaCode,
        assignedOperator: item.operator || "Unassigned",
        hubId,
      },
      create: {
        assetId: item.assetId,
        equipCode: item.equipCode,
        name: item.equipment,
        model: `${item.equipCode} — ${item.equipment}`,
        gsaCode: item.gsaCode,
        assignedOperator: item.operator || "Unassigned",
        status: "OPERATIONAL",
        hubId,
      },
    });
  }

  const totalKmSeeded = ROAD_WORK_LOGS.reduce((sum, r) => sum + r.kmCompleted, 0);
  console.log(
    `Seed completed (${REPORT_DATE}): 1 System Admin + ${HUBS.length} Hubs (22,042 gal remaining) + ${FLEET_ROSTER.length} Fleet Assets + ${ROAD_WORK_LOGS.length} Road/Work Logs (${totalKmSeeded.toFixed(3)} km).`
  );
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    throw err;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });