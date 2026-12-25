import {
  bedTypes,
  bookableActivities,
  deliveryOptions,
  diningVenues,
  housekeepingItems,
  maintenanceCategories,
  maintenanceUrgencyOptions,
  minibarProducts,
  roomServiceMenu,
  spaTreatments,
  sunbedSessions,
  sunbedZones,
  timePreferenceOptions,
} from '@/data';
import { currentLanguage, localize, t } from '@/i18n';
import type { IconName } from '@/types/content';
import type {
  RequestQuantity,
  RequestRecord,
  RequestStatus,
  RequestType,
  TimePreference,
} from '@/types/requests';

import { formatDateLong, formatDateShort } from './dates';

export const STATUS_SEQUENCE: RequestStatus[] = ['received', 'in_progress', 'done'];

export const REQUEST_TYPE_ICONS: Record<RequestType, IconName> = {
  restaurant: 'restaurant-outline',
  spa: 'flower-outline',
  housekeeping: 'sparkles-outline',
  maintenance: 'construct-outline',
  minibar: 'wine-outline',
  roomService: 'cart-outline',
  sunbed: 'sunny-outline',
  activity: 'trophy-outline',
};

export function statusIndex(status: RequestStatus): number {
  return STATUS_SEQUENCE.indexOf(status);
}

export function nextRequestStatus(status: RequestStatus): RequestStatus | null {
  const index = statusIndex(status);
  return STATUS_SEQUENCE[index + 1] ?? null;
}

export function isActiveStatus(status: RequestStatus): boolean {
  return status !== 'done';
}

export function countActiveRequests(requests: RequestRecord[]): number {
  return requests.filter((request) => isActiveStatus(request.status)).length;
}

export interface RequestPresentation {
  title: string;
  typeLabel: string;
  summary: string;
  lines: { label: string; value: string }[];
  note?: string;
  totalTnd?: number;
  icon: IconName;
  urgent: boolean;
}

function formatTnd(amount: number): string {
  return t('requests.priceLine', { amount });
}

function findTimePreference(id: TimePreference) {
  return timePreferenceOptions.find((option) => option.id === id);
}

function cartLines(items: RequestQuantity[], catalog: { id: string; name: Parameters<typeof localize>[0]; priceTnd: number }[]) {
  return items
    .map((entry) => {
      const product = catalog.find((candidate) => candidate.id === entry.id);
      if (!product) return null;
      return { entry, product };
    })
    .filter((value): value is NonNullable<typeof value> => value !== null);
}

export function lineTotal(items: RequestQuantity[], catalog: { id: string; priceTnd: number }[]): number {
  return items.reduce((sum, entry) => {
    const product = catalog.find((candidate) => candidate.id === entry.id);
    return sum + (product ? product.priceTnd * entry.quantity : 0);
  }, 0);
}

export function itemCount(items: RequestQuantity[]): number {
  return items.reduce((sum, entry) => sum + entry.quantity, 0);
}

function basePresentation(request: RequestRecord): Pick<RequestPresentation, 'typeLabel' | 'icon' | 'urgent'> {
  return {
    typeLabel: t(`requests.kinds.${request.type}`),
    icon: REQUEST_TYPE_ICONS[request.type],
    urgent: Boolean(request.urgent),
  };
}

/** Localized, display-ready projection of a stored request (used by guest, staff and banners). */
export function getRequestPresentation(request: RequestRecord): RequestPresentation {
  const language = currentLanguage();
  const base = basePresentation(request);
  const { payload } = request;

  switch (payload.kind) {
    case 'restaurant': {
      const venue = diningVenues.find((item) => item.id === payload.venueId);
      const venueName = venue ? localize(venue.title, language) : base.typeLabel;
      const lines = [
        { label: t('requests.venue'), value: venueName },
        { label: t('requests.date'), value: formatDateLong(payload.date, language) },
        { label: t('requests.time'), value: payload.time },
        { label: t('requests.guests'), value: t('requests.partyOf', { count: payload.partySize }) },
      ];
      if (payload.specialRequests) {
        lines.push({ label: t('requests.specialRequests'), value: payload.specialRequests });
      }
      return {
        ...base,
        title: venueName,
        summary: `${formatDateShort(payload.date, language)} · ${payload.time} · ${t('requests.partyOf', { count: payload.partySize })}`,
        lines,
        note: payload.specialRequests,
        icon: venue?.icon ?? base.icon,
      };
    }
    case 'spa': {
      const treatment = spaTreatments.find((item) => item.id === payload.treatmentId);
      const treatmentName = treatment ? localize(treatment.name, language) : base.typeLabel;
      const lines = [
        { label: t('requests.treatment'), value: treatmentName },
        { label: t('requests.date'), value: formatDateLong(payload.date, language) },
        { label: t('requests.time'), value: payload.time },
      ];
      if (treatment) {
        lines.push({ label: t('requests.duration'), value: t('flows.minutes', { count: treatment.durationMin }) });
      }
      if (payload.specialRequests) {
        lines.push({ label: t('requests.specialRequests'), value: payload.specialRequests });
      }
      return {
        ...base,
        title: treatmentName,
        summary: `${formatDateShort(payload.date, language)} · ${payload.time} · ${t('requests.kinds.spa')}`,
        lines,
        note: payload.specialRequests,
        totalTnd: request.totalTnd,
        icon: treatment?.icon ?? base.icon,
      };
    }
    case 'housekeeping': {
      const lines = payload.items.map((entry) => {
        const item = housekeepingItems.find((candidate) => candidate.id === entry.id);
        return {
          label: item ? localize(item.name, language) : entry.id,
          value: `× ${entry.quantity}`,
        };
      });
      const timeOption = findTimePreference(payload.timePreference);
      if (timeOption) {
        lines.push({ label: t('requests.timePreference'), value: localize(timeOption.name, language) });
      }
      const summary = payload.items
        .map((entry) => {
          const item = housekeepingItems.find((candidate) => candidate.id === entry.id);
          return `${entry.quantity} × ${item ? localize(item.name, language) : entry.id}`;
        })
        .join(' · ');
      return {
        ...base,
        title: base.typeLabel,
        summary,
        lines,
        note: payload.note,
      };
    }
    case 'maintenance': {
      const category = maintenanceCategories.find((item) => item.id === payload.category);
      const urgency = maintenanceUrgencyOptions.find((item) => item.id === payload.urgency);
      const visit = findTimePreference(payload.visitTime);
      const title = category ? localize(category.name, language) : base.typeLabel;
      return {
        ...base,
        title,
        summary: `${urgency ? localize(urgency.name, language) : ''} · ${visit ? localize(visit.name, language) : ''}`,
        lines: [
          { label: t('requests.category'), value: title },
          { label: t('requests.urgency'), value: urgency ? localize(urgency.name, language) : payload.urgency },
          { label: t('requests.visitTime'), value: visit ? localize(visit.name, language) : payload.visitTime },
          { label: t('requests.details'), value: payload.description },
        ],
        note: payload.description,
        icon: category?.icon ?? base.icon,
      };
    }
    case 'minibar': {
      const products = cartLines(payload.items, minibarProducts);
      const lines = products.map(({ entry, product }) => ({
        label: t('requests.itemLine', { quantity: entry.quantity, name: localize(product.name, language) }),
        value: formatTnd(product.priceTnd * entry.quantity),
      }));
      const count = itemCount(payload.items);
      return {
        ...base,
        title: base.typeLabel,
        summary: `${t('requests.itemsCount', { count })} · ${formatTnd(request.totalTnd ?? 0)}`,
        lines,
        note: payload.note,
        totalTnd: request.totalTnd,
      };
    }
    case 'roomService': {
      const products = cartLines(payload.items, roomServiceMenu);
      const delivery = deliveryOptions.find((option) => option.id === payload.delivery);
      const lines = products.map(({ entry, product }) => ({
        label: t('requests.itemLine', { quantity: entry.quantity, name: localize(product.name, language) }),
        value: formatTnd(product.priceTnd * entry.quantity),
      }));
      lines.push({
        label: t('requests.delivery'),
        value: delivery ? localize(delivery.name, language) : payload.delivery,
      });
      const count = itemCount(payload.items);
      return {
        ...base,
        title: base.typeLabel,
        summary: `${t('requests.itemsCount', { count })} · ${delivery ? localize(delivery.name, language) : ''}`,
        lines,
        note: payload.note,
        totalTnd: request.totalTnd,
      };
    }
    case 'sunbed': {
      const zone = sunbedZones.find((item) => item.id === payload.zone);
      const bed = bedTypes.find((item) => item.id === payload.bedType);
      const session = sunbedSessions.find((item) => item.id === payload.session);
      const zoneName = zone ? localize(zone.name, language) : base.typeLabel;
      const bedName = bed ? localize(bed.name, language) : payload.bedType;
      const sessionName = session ? localize(session.name, language) : payload.session;
      const lines = [
        { label: t('requests.zone'), value: zoneName },
        { label: t('requests.bedType'), value: bedName },
        { label: t('requests.date'), value: formatDateLong(payload.date, language) },
        {
          label: t('requests.session'),
          value: session ? `${sessionName} · ${localize(session.time, language)}` : sessionName,
        },
        { label: t('requests.guests'), value: t('requests.guestsCount', { count: payload.guests }) },
      ];
      return {
        ...base,
        title: `${zoneName} · ${bedName}`,
        summary: `${formatDateShort(payload.date, language)} · ${sessionName} · ${t('requests.guestsCount', { count: payload.guests })}`,
        lines,
        totalTnd: request.totalTnd,
        icon: zone?.icon ?? base.icon,
      };
    }
    case 'activity': {
      const activity = bookableActivities.find((item) => item.id === payload.activityId);
      const activityName = activity ? localize(activity.name, language) : base.typeLabel;
      const lines = [
        { label: t('requests.activity'), value: activityName },
        { label: t('requests.date'), value: formatDateLong(payload.date, language) },
        { label: t('requests.time'), value: payload.time },
        { label: t('requests.participants'), value: t('requests.participants', { count: payload.participants }) },
      ];
      if (activity) {
        lines.push({ label: t('requests.location'), value: localize(activity.location, language) });
      }
      return {
        ...base,
        title: activityName,
        summary: `${formatDateShort(payload.date, language)} · ${payload.time} · ${t('requests.participants', { count: payload.participants })}`,
        lines,
        note: payload.note,
        totalTnd: request.totalTnd,
        icon: activity?.icon ?? base.icon,
      };
    }
  }
}

/** Guest view: active requests first, then most recent first. */
export function sortRequestsForGuest(requests: RequestRecord[]): RequestRecord[] {
  return [...requests].sort((a, b) => {
    const activeDiff = Number(isActiveStatus(b.status)) - Number(isActiveStatus(a.status));
    if (activeDiff !== 0) return activeDiff;
    return b.createdAt - a.createdAt;
  });
}

/** Staff view: brand-new requests first, then in progress, then completed (most recent first). */
export function sortRequestsForStaff(requests: RequestRecord[]): RequestRecord[] {
  const rank: Record<RequestStatus, number> = { received: 0, in_progress: 1, done: 2 };
  return [...requests].sort((a, b) => {
    const rankDiff = rank[a.status] - rank[b.status];
    if (rankDiff !== 0) return rankDiff;
    return b.updatedAt - a.updatedAt;
  });
}
