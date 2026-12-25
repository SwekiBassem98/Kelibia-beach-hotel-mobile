export type RequestType =
  | 'restaurant'
  | 'spa'
  | 'housekeeping'
  | 'maintenance'
  | 'minibar'
  | 'roomService'
  | 'sunbed'
  | 'activity';

export type RequestStatus = 'received' | 'in_progress' | 'done';

export type TimePreference = 'now' | 'morning' | 'afternoon' | 'evening' | 'turndown';

export type HousekeepingItemId = 'towels' | 'robe' | 'pillows' | 'sheets';

export type MaintenanceCategoryId =
  | 'plumbing'
  | 'airConditioning'
  | 'electricity'
  | 'tvWifi'
  | 'lock'
  | 'other';

export type MaintenanceUrgency = 'standard' | 'urgent';

export type DeliveryPreference = 'asap' | 'in30' | 'in60';

export type SunbedZoneId = 'pool' | 'beach';

export type BedTypeId = 'sunbed' | 'daybed';

export type SunbedSessionId = 'morning' | 'afternoon' | 'fullDay';

export interface RequestQuantity {
  id: string;
  quantity: number;
}

export interface RestaurantPayload {
  kind: 'restaurant';
  venueId: string;
  /** Local calendar day, YYYY-MM-DD. */
  date: string;
  /** 24h clock, HH:MM. */
  time: string;
  partySize: number;
  specialRequests?: string;
}

export interface SpaPayload {
  kind: 'spa';
  treatmentId: string;
  date: string;
  time: string;
  specialRequests?: string;
}

export interface HousekeepingPayload {
  kind: 'housekeeping';
  items: RequestQuantity[];
  timePreference: TimePreference;
  note?: string;
}

export interface MaintenancePayload {
  kind: 'maintenance';
  category: MaintenanceCategoryId;
  urgency: MaintenanceUrgency;
  description: string;
  visitTime: Exclude<TimePreference, 'turndown'>;
}

export interface MinibarPayload {
  kind: 'minibar';
  items: RequestQuantity[];
  note?: string;
}

export interface RoomServicePayload {
  kind: 'roomService';
  items: RequestQuantity[];
  delivery: DeliveryPreference;
  note?: string;
}

export interface SunbedPayload {
  kind: 'sunbed';
  zone: SunbedZoneId;
  bedType: BedTypeId;
  date: string;
  session: SunbedSessionId;
  guests: number;
}

export interface ActivityPayload {
  kind: 'activity';
  activityId: string;
  date: string;
  time: string;
  participants: number;
  note?: string;
}

export type RequestPayload =
  | RestaurantPayload
  | SpaPayload
  | HousekeepingPayload
  | MaintenancePayload
  | MinibarPayload
  | RoomServicePayload
  | SunbedPayload
  | ActivityPayload;

/** Guest identity snapshot. `name: null` means the guest checked out as anonymous (guest mode). */
export interface RequestGuest {
  name: string | null;
  roomNumber: string;
}

export interface RequestTimelineEntry {
  status: RequestStatus;
  at: number;
}

export interface RequestRecord {
  id: string;
  /** Short human-readable reference, e.g. "R-1042". */
  code: string;
  type: RequestType;
  payload: RequestPayload;
  status: RequestStatus;
  createdAt: number;
  updatedAt: number;
  timeline: RequestTimelineEntry[];
  guest: RequestGuest;
  totalTnd?: number;
  urgent?: boolean;
}

/** What the flows hand to the store. Identity, code and timeline are added by the engine. */
export interface RequestDraft {
  type: RequestType;
  payload: RequestPayload;
  totalTnd?: number;
  urgent?: boolean;
}

/** Transient banner shown to the guest when staff (or demo mode) moves a request forward. */
export interface RequestBanner {
  id: string;
  requestId: string;
  code: string;
  status: RequestStatus;
  createdAt: number;
}

export interface FlowLaunchContext {
  venueId?: string;
  treatmentId?: string;
  activityId?: string;
  zone?: SunbedZoneId;
}

export type FlowKind = RequestType;
