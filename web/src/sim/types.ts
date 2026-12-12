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
  /** "planned" = maintenance posted in advance; "unplanned" = critical notice during the day. */
  constraintKind?: "planned" | "unplanned";
  /** Journey step at which the restriction was posted. */
  constraintStep?: number;
  rightsNote?: string;
  /** Intermediate map waypoints [lon, lat] for drawing. */
  via?: [number, number][];
}
export interface RouteLeg { segment: string; direction: "forward" | "reverse" }
export interface Route { id: string; name: string; from: string; to: string; legs: RouteLeg[] }
export interface Offer { id: string; supplier: string; receiptNode: string; commodityPrice: number; available: number }
export interface GasNetwork { nodes: GasNode[]; segments: Segment[]; routes: Route[]; offers: Offer[] }

export interface Purchase { id: string; offerId: string; supplier: string; receiptNode: string; quantity: number; commodityPrice: number; purpose: PurchasePurpose }
/** baseload = planned day-ahead supply; replacement = replaces gas stranded by a cut; incremental = covers a higher requirement. */
export type PurchasePurpose = "baseload" | "replacement" | "incremental";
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
  /** Every change to the day's requirement after the scenario was created (e.g. a weather update). */
  requirementChanges: RequirementChange[];
  /** One utilization snapshot per journey step reached (last logged action of the step wins). */
  conditionHistory: ConditionSnapshot[];
}
export interface RequirementChange { step: number; from: number; to: number; reason: string }

export type ConditionLabel = "normal" | "tight" | "constrained" | "outage";
export interface SegmentCondition {
  segmentId: string; name: string; status: SegmentStatus;
  designCapacity: number; operationalCapacity: number;
  othersScheduled: number;
  /** The utility's confirmed (scheduled) quantity on the segment. */
  utilityScheduled: number;
  /** The utility's nominated quantity still awaiting pipeline confirmation. */
  utilityPending: number;
  /** othersScheduled + utilityScheduled. */
  totalScheduled: number;
  /** totalScheduled ÷ operationalCapacity, rounded to 4 decimals (0 when capacity is 0). */
  utilization: number;
  /** Additional MMBtu/d the utility could still nominate on this segment (firm or interruptible). */
  availableToUtility: number;
  condition: ConditionLabel;
}
export interface ConditionSnapshot { step: number; clock: string; utilization: Record<string, number>; condition: Record<string, ConditionLabel> }

export type AlertSeverity = "info" | "watch" | "warning" | "critical";
export type AlertSource = "pipeline notice" | "scheduling" | "finance" | "weather";
export interface OperationalAlert {
  /** Stable id (same state → same id), e.g. "notice:MAIN_S". */
  id: string;
  severity: AlertSeverity;
  title: string; message: string;
  segmentIds: string[]; routeIds: string[];
  /** Journey step the alert refers to. */
  step: number;
  source: AlertSource;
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
