import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { roomServiceMenu } from '@/data';
import { addDaysKey, todayKey } from '@/lib/dates';
import { nextRequestStatus, lineTotal } from '@/lib/requestPresentation';
import { useAuthStore } from '@/store/useAuthStore';
import type {
  RequestBanner,
  RequestDraft,
  RequestRecord,
  RequestStatus,
  RequestType,
} from '@/types/requests';

/** Auto-advance cadence used by demo mode (and by the staff "Advance" simulation). */
export const DEMO_STEP_MS = 4200;

const CODE_PREFIX: Record<RequestType, string> = {
  restaurant: 'R',
  spa: 'S',
  housekeeping: 'H',
  maintenance: 'M',
  minibar: 'MB',
  roomService: 'RS',
  sunbed: 'SB',
  activity: 'A',
};

const INITIAL_SEQUENCE = 1040;

interface RequestState {
  requests: RequestRecord[];
  demoMode: boolean;
  sequence: number;
  demoEpoch: number;
  hydrated: boolean;
  hydrateError: boolean;
  banners: RequestBanner[];
  submitRequest: (draft: RequestDraft) => RequestRecord;
  setRequestStatus: (id: string, status: RequestStatus) => void;
  advanceRequest: (id: string) => void;
  reopenRequest: (id: string) => void;
  removeRequest: (id: string) => void;
  clearDone: () => void;
  setDemoMode: (enabled: boolean) => void;
  processDemoTick: (now: number) => void;
  dismissBanner: (id: string) => void;
  addSampleRequest: () => RequestRecord;
  resetRequests: () => void;
  setHydrated: (hydrated: boolean, error?: boolean) => void;
}

function snapshotGuest(): RequestRecord['guest'] {
  const session = useAuthStore.getState().session;
  if (session?.mode === 'user') {
    return { name: session.user.name, roomNumber: session.user.roomNumber };
  }
  return { name: null, roomNumber: '' };
}

export const useRequestStore = create<RequestState>()(
  persist(
    (set, get) => ({
      requests: [],
      demoMode: false,
      sequence: INITIAL_SEQUENCE,
      demoEpoch: 0,
      hydrated: false,
      hydrateError: false,
      banners: [],

      submitRequest: (draft) => {
        const state = get();
        const now = Date.now();
        const nextSequence = state.sequence + 1;
        const code = `${CODE_PREFIX[draft.type]}-${nextSequence}`;
        const record: RequestRecord = {
          id: `req_${nextSequence}_${now.toString(36)}`,
          code,
          type: draft.type,
          payload: draft.payload,
          status: 'received',
          createdAt: now,
          updatedAt: now,
          timeline: [{ status: 'received', at: now }],
          guest: snapshotGuest(),
          totalTnd: draft.totalTnd,
          urgent: draft.urgent,
        };
        set({ requests: [record, ...state.requests], sequence: nextSequence });
        return record;
      },

      setRequestStatus: (id, status) => {
        const state = get();
        const target = state.requests.find((request) => request.id === id);
        if (!target || target.status === status) return;
        const now = Date.now();
        const updated: RequestRecord = {
          ...target,
          status,
          updatedAt: now,
          timeline: [...target.timeline, { status, at: now }],
        };
        const banners =
          status === 'received'
            ? state.banners
            : [
                ...state.banners,
                {
                  id: `banner_${now.toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
                  requestId: id,
                  code: target.code,
                  status,
                  createdAt: now,
                },
              ];
        set({
          requests: state.requests.map((request) => (request.id === id ? updated : request)),
          banners,
        });
      },

      advanceRequest: (id) => {
        const target = get().requests.find((request) => request.id === id);
        if (!target) return;
        const next = nextRequestStatus(target.status);
        if (next) get().setRequestStatus(id, next);
      },

      reopenRequest: (id) => {
        get().setRequestStatus(id, 'in_progress');
      },

      removeRequest: (id) => {
        set({
          requests: get().requests.filter((request) => request.id !== id),
          banners: get().banners.filter((banner) => banner.requestId !== id),
        });
      },

      clearDone: () => {
        set({ requests: get().requests.filter((request) => request.status !== 'done') });
      },

      setDemoMode: (enabled) => {
        set({ demoMode: enabled, demoEpoch: enabled ? Date.now() : 0 });
      },

      processDemoTick: (now) => {
        const state = get();
        if (!state.demoMode) return;
        let changed = false;
        const newBanners: RequestBanner[] = [];
        const requests = state.requests.map((request) => {
          if (request.status === 'done') return request;
          const lastEntry = request.timeline[request.timeline.length - 1];
          const lastAt = lastEntry?.at ?? request.updatedAt;
          const base = Math.max(lastAt, state.demoEpoch || 0);
          if (now - base < DEMO_STEP_MS) return request;
          const next = nextRequestStatus(request.status);
          if (!next) return request;
          changed = true;
          newBanners.push({
            id: `banner_${now.toString(36)}_${request.id}_${next}`,
            requestId: request.id,
            code: request.code,
            status: next,
            createdAt: now,
          });
          return {
            ...request,
            status: next,
            updatedAt: now,
            timeline: [...request.timeline, { status: next, at: now }],
          };
        });
        if (!changed) return;
        set({ requests, banners: [...state.banners, ...newBanners] });
      },

      dismissBanner: (id) => {
        set({ banners: get().banners.filter((banner) => banner.id !== id) });
      },

      addSampleRequest: () => {
        const sequence = get().sequence;
        const slot = sequence % 3;
        if (slot === 0) {
          return get().submitRequest({
            type: 'housekeeping',
            payload: {
              kind: 'housekeeping',
              items: [
                { id: 'towels', quantity: 2 },
                { id: 'pillows', quantity: 1 },
              ],
              timePreference: 'now',
              note: 'Thank you!',
            },
          });
        }
        if (slot === 1) {
          return get().submitRequest({
            type: 'roomService',
            payload: {
              kind: 'roomService',
              items: [
                { id: 'rs-pasta', quantity: 1 },
                { id: 'rs-lemonade', quantity: 2 },
              ],
              delivery: 'asap',
              note: 'Extra napkins, please.',
            },
            totalTnd: lineTotal(
              [
                { id: 'rs-pasta', quantity: 1 },
                { id: 'rs-lemonade', quantity: 2 },
              ],
              roomServiceMenu,
            ),
          });
        }
        const tomorrow = addDaysKey(todayKey(), 1);
        return get().submitRequest({
          type: 'restaurant',
          payload: {
            kind: 'restaurant',
            venueId: 'la-fontaine',
            date: tomorrow,
            time: '19:30',
            partySize: 4,
            specialRequests: 'Quiet table, celebrating an anniversary.',
          },
        });
      },

      resetRequests: () => {
        set({ requests: [], banners: [], sequence: INITIAL_SEQUENCE });
      },

      setHydrated: (hydrated, error = false) => set({ hydrated, hydrateError: error }),
    }),
    {
      name: 'kelibia-beach-requests',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        requests: state.requests,
        demoMode: state.demoMode,
        sequence: state.sequence,
        demoEpoch: state.demoEpoch,
      }),
      onRehydrateStorage: () => (state, error) => {
        if (error) {
          state?.setHydrated(true, true);
          return;
        }
        state?.setHydrated(true, false);
      },
    },
  ),
);

