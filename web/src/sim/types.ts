// Types for the deterministic gas network simulation. Volumes are MMBtu per gas day; prices are $/MMBtu.
export type NodeKind = "supply" | "interconnect" | "compressor" | "delivery";
export interface GasNode { id: string; name: string; kind: NodeKind; lon: number; lat: number; schematic: { x: number; y: number } }

export type SegmentStatus = "normal" | "restricted" | "outage";
export interface Segment {
  id: string; name: string; from: string; to: string;
  /** If false, gas may only flow from → to. */
  bidirectional: boolean;
  designCapacity: number;
  /** Capacity the pipeline can operate today (reduced by maintenance or restrictions). */
  operationalCapacity: number;
  /** Total firm capacity sold on the segment (all shippers). */
  firmSubscribed: number;
  /** Quantity scheduled by other shippers (not the utility). */
  othersScheduled: number;
  /** The utility's firm contractual rights on the segment. */
  firmRights: number;
  /** Transport usage rate, $/MMBtu. */
  rate: number;
  status: SegmentStatus;
  constraintNote?: string;
  rightsNote?: string;
  /** Intermediate map waypoints [lon, lat] for drawing. */
  via?: [number, number][];
}
export interface RouteLeg { segment: string; direction: "forward" | "reverse" }
export interface Route { id: string; name: string; from: string; to: string; legs: RouteLeg[] }
export interface Offer { id: string; supplier: string; receiptNode: string; commodityPrice: number; available: number }
export interface GasNetwork { nodes: GasNode[]; segments: Segment[]; routes: Route[]; offers: Offer[] }

export interface Purchase { id: string; offerId: string; supplier: string; receiptNode: string; quantity: number; commodityPrice: number; purpose: "baseload" | "replacement" }
export type NominationStatus = "nominated" | "scheduled";
export interface Nomination {
  id: string; purchaseId: string; routeId: string; cycle: NaesbCycle;
  /** What the utility asked the pipeline to move. */
  nominated: number;
  /** What the pipeline confirmed and scheduled (0 until confirmed). */
  scheduled: number;
  /** Quantity the pipeline cut after confirming (e.g. a restriction). */
  cut: number;
  status: NominationStatus;
}
export type NaesbCycle = "Timely" | "Evening" | "Intraday 1" | "Intraday 2" | "Intraday 3";

export interface LogEntry { step: number; clock: string; actor: string; kind: "info" | "action" | "event" | "warning"; message: string }

export interface Assumptions {
  requirement: number;
  /** Commodity price of the baseload offer at the primary receipt pool. */
  primaryCommodityPrice: number;
  /** Commodity price of the replacement offer at Mobile Bay. */
  replacementCommodityPrice: number;
  /** Operational capacity the restricted segment can carry during the event. */
  restrictedOperationalCapacity: number;
  /** The utility's firm rights on the alternative (Gulf Crossing) route. */
  alternativeFirmRights: number;
}

export interface SimState {
  network: GasNetwork;
  assumptions: Assumptions;
  plantId: string;
  requirement: number;
  purchases: Purchase[];
  nominations: Nomination[];
  /** 1–13: the gas-day journey step the user has reached. */
  step: number;
  clockMinutes: number;
  dayClosed: boolean;
  log: LogEntry[];
  seq: number;
}

export interface LegCheck { segment: string; ok: boolean; available: number; reason?: string; interruptible?: boolean }
export interface RouteEvaluation {
  routeId: string; name: string; feasible: boolean;
  /** Most additional MMBtu/d the utility could schedule on this route now. */
  maxAdditional: number;
  transportRate: number;
  reasons: string[];
  legs: LegCheck[];
}

export interface PurchaseSummary {
  purchaseId: string; supplier: string; purpose: Purchase["purpose"]; commodityPrice: number;
  purchased: number; nominated: number; scheduled: number; delivered: number;
  /** Purchased but not deliverable on scheduled transport (tracked separately; settlement cost excluded). */
  stranded: number;
}
export interface DaySummary {
  requirement: number; purchased: number; nominated: number; scheduled: number; delivered: number;
  shortfall: number;
  /** delivered − requirement after the gas day closes (negative = plant under-delivered). */
  imbalance: number | null;
  baselineCost: number;
  /** Commodity + transport on scheduled (or delivered) volumes. */
  commodityCost: number; transportCost: number; totalCost: number;
  premiumVsBaseline: number;
  averageDeliveredPrice: number;
  strandedVolume: number;
  byPurchase: PurchaseSummary[];
  segmentFlows: Record<string, number>;
  exclusions: string[];
}
