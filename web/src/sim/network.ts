// Illustrative Florida gas network for the EnergyIQ Gas Operations prototype.
// [CONTEXT] Node locations follow public geography: South Louisiana and Mobile Bay supply areas,
// an east Alabama interconnect corridor, and the Central Florida Hub in Osceola County (EIA Today in Energy #31972).
// [HYPOTHETICAL] Every segment name, capacity, contract right, rate, supplier and price is invented for teaching.
// The segments are loosely inspired by the corridors of public interstate pipelines, but they are NOT
// those pipelines and their numbers are not those pipelines' tariffs, capacities or schedules.
// othersScheduled on the mainline is set below full so a normal summer day reads normal/tight before any event
// (Sprint 2). It does not affect firm feasibility, which depends only on the utility's rights and the pro-rata cut.
import type { GasNetwork } from "./types.ts";

export const NETWORK: GasNetwork = {
  nodes: [
    { id: "REC_LA", name: "Gulf Coast Supply Pool (South Louisiana)", kind: "supply", lon: -91.8, lat: 30.05, schematic: { x: 80, y: 120 } },
    { id: "REC_MB", name: "Mobile Bay Supply Pool (Alabama)", kind: "supply", lon: -88.1, lat: 30.55, schematic: { x: 300, y: 330 } },
    { id: "REC_AL", name: "East Alabama Interconnect (supply pool)", kind: "supply", lon: -85.8, lat: 32.85, schematic: { x: 560, y: 40 } },
    { id: "CS_PAN", name: "Panhandle Compressor Station", kind: "compressor", lon: -86.6, lat: 30.85, schematic: { x: 330, y: 120 } },
    { id: "CS_BIG", name: "Big Bend Compressor Station", kind: "compressor", lon: -83.55, lat: 30.2, schematic: { x: 580, y: 120 } },
    { id: "HUB_CF", name: "Central Florida Hub (Osceola County)", kind: "interconnect", lon: -81.2, lat: 28.2, schematic: { x: 820, y: 40 } },
    { id: "PLANT_A", name: "Bayside Energy Center (fictional combined-cycle plant)", kind: "delivery", lon: -82.45, lat: 27.85, schematic: { x: 820, y: 230 } },
  ],
  segments: [
    { id: "MAIN_W", name: "Gulf Coast Mainline: West", from: "REC_LA", to: "CS_PAN", bidirectional: false,
      designCapacity: 900_000, operationalCapacity: 900_000, firmSubscribed: 900_000, othersScheduled: 690_000, firmRights: 120_000, rate: 0.15,
      status: "normal", via: [[-89.9, 30.4], [-88.3, 30.95]] },
    { id: "MAIN_E", name: "Gulf Coast Mainline: Panhandle", from: "CS_PAN", to: "CS_BIG", bidirectional: false,
      designCapacity: 800_000, operationalCapacity: 800_000, firmSubscribed: 800_000, othersScheduled: 620_000, firmRights: 110_000, rate: 0.15,
      status: "normal", via: [[-85.2, 30.7]] },
    { id: "MAIN_S", name: "Gulf Coast Mainline: Peninsula Lateral", from: "CS_BIG", to: "PLANT_A", bidirectional: false,
      designCapacity: 600_000, operationalCapacity: 600_000, firmSubscribed: 600_000, othersScheduled: 400_000, firmRights: 100_000, rate: 0.10,
      status: "normal", via: [[-82.9, 29.3]] },
    { id: "GULF_X", name: "Gulf Crossing (subsea)", from: "REC_MB", to: "PLANT_A", bidirectional: false,
      designCapacity: 1_000_000, operationalCapacity: 1_000_000, firmSubscribed: 1_000_000, othersScheduled: 900_000, firmRights: 35_000, rate: 0.30,
      status: "normal", via: [[-86.6, 29.2], [-84.3, 28.0]],
      rightsNote: "Assumed: the utility holds (or has acquired through capacity release) 35,000 MMBtu/d of firm rights with a secondary delivery point at Bayside." },
    { id: "SE_N", name: "Southeast Lateral", from: "REC_AL", to: "HUB_CF", bidirectional: false,
      designCapacity: 1_050_000, operationalCapacity: 1_050_000, firmSubscribed: 1_050_000, othersScheduled: 1_050_000, firmRights: 0, rate: 0.25,
      status: "normal", via: [[-84.6, 31.6], [-82.6, 29.6]] },
    { id: "HUB_LAT", name: "Hub-to-Bayside Lateral", from: "HUB_CF", to: "PLANT_A", bidirectional: false,
      designCapacity: 250_000, operationalCapacity: 250_000, firmSubscribed: 250_000, othersScheduled: 180_000, firmRights: 50_000, rate: 0.10,
      status: "normal" },
    { id: "MB_TIE", name: "Mobile Bay Tie (flows west only)", from: "CS_PAN", to: "REC_MB", bidirectional: false,
      designCapacity: 300_000, operationalCapacity: 300_000, firmSubscribed: 300_000, othersScheduled: 300_000, firmRights: 0, rate: 0.05,
      status: "normal" },
  ],
  routes: [
    { id: "R_PRIMARY", name: "Primary: Mainline West → Panhandle → Peninsula Lateral", from: "REC_LA", to: "PLANT_A",
      legs: [{ segment: "MAIN_W", direction: "forward" }, { segment: "MAIN_E", direction: "forward" }, { segment: "MAIN_S", direction: "forward" }] },
    { id: "R_GULFX", name: "Alternative: Gulf Crossing from Mobile Bay", from: "REC_MB", to: "PLANT_A",
      legs: [{ segment: "GULF_X", direction: "forward" }] },
    { id: "R_SE", name: "Alternative: Southeast Lateral via Central Florida Hub", from: "REC_AL", to: "PLANT_A",
      legs: [{ segment: "SE_N", direction: "forward" }, { segment: "HUB_LAT", direction: "forward" }] },
    { id: "R_MBTIE", name: "Alternative: Mobile Bay Tie (backhaul) into the Mainline", from: "REC_MB", to: "PLANT_A",
      legs: [{ segment: "MB_TIE", direction: "reverse" }, { segment: "MAIN_E", direction: "forward" }, { segment: "MAIN_S", direction: "forward" }] },
    { id: "R_LA_TIE", name: "Alternative: Gulf Coast pool via Mobile Bay Tie and Gulf Crossing", from: "REC_LA", to: "PLANT_A",
      legs: [{ segment: "MAIN_W", direction: "forward" }, { segment: "MB_TIE", direction: "forward" }, { segment: "GULF_X", direction: "forward" }] },
  ],
  offers: [
    { id: "O_BAYOU", supplier: "Bayou Energy Marketing (fictional)", receiptNode: "REC_LA", commodityPrice: 3.10, available: 150_000 },
    { id: "O_DELTA", supplier: "Delta Producer Services (fictional)", receiptNode: "REC_LA", commodityPrice: 3.18, available: 80_000 },
    { id: "O_GULFSHORE", supplier: "Gulf Shore Supply Co. (fictional)", receiptNode: "REC_MB", commodityPrice: 3.95, available: 60_000 },
    { id: "O_PIEDMONT", supplier: "Piedmont Gas Partners (fictional)", receiptNode: "REC_AL", commodityPrice: 3.80, available: 50_000 },
  ],
};
