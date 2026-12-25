import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { BoardId, RoomTypeId } from '@/data/stay';
import { addDaysKey, todayKey } from '@/lib/dates';
import { normalizeEmail } from '@/lib/validation';

export const DEMO_EMAIL = 'demo@kelibia.tn';
export const DEMO_PASSWORD = 'kelibia2026';

/** Bump when persisted auth data changes shape (v2 added stay details + new demo guest). */
const AUTH_PERSIST_VERSION = 2;

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  /** Local demo only: never store real passwords like this in production. */
  password: string;
  createdAt: number;
  isDemo?: boolean;
  roomType: RoomTypeId;
  roomNumber: string;
  /** Local calendar days, YYYY-MM-DD. */
  checkIn: string;
  checkOut: string;
  guests: number;
  board: BoardId;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  roomType: RoomTypeId;
  roomNumber: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  board: BoardId;
}

export type AuthSession = { mode: 'user'; user: UserAccount } | { mode: 'guest' } | null;

export type AuthResult =
  | { ok: true; user: UserAccount }
  | { ok: false; error: 'invalidCredentials' | 'emailTaken' };

export const DEMO_ACCOUNT: UserAccount = {
  id: 'demo-bassem',
  name: 'Bassem Sweki',
  email: DEMO_EMAIL,
  password: DEMO_PASSWORD,
  createdAt: 0,
  isDemo: true,
  roomType: 'suite',
  roomNumber: '412',
  checkIn: '2026-12-18',
  checkOut: '2026-12-25',
  guests: 2,
  board: 'halfBoard',
};

function normalizeAccount(account: UserAccount): UserAccount {
  return {
    ...account,
    roomType: account.roomType ?? 'classique',
    roomNumber: account.roomNumber ?? '',
    checkIn: account.checkIn ?? todayKey(),
    checkOut: account.checkOut ?? addDaysKey(todayKey(), 3),
    guests: account.guests ?? 2,
    board: account.board ?? 'halfBoard',
  };
}

interface AuthState {
  hydrated: boolean;
  hasCompletedOnboarding: boolean;
  session: AuthSession;
  accounts: UserAccount[];
  setHydrated: (hydrated: boolean) => void;
  continueAsGuest: () => void;
  login: (email: string, password: string) => AuthResult;
  register: (input: RegisterInput) => AuthResult;
  logout: () => void;
  resetOnboarding: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      hydrated: false,
      hasCompletedOnboarding: false,
      session: null,
      accounts: [DEMO_ACCOUNT],
      setHydrated: (hydrated) => set({ hydrated }),
      continueAsGuest: () => set({ session: { mode: 'guest' }, hasCompletedOnboarding: true }),
      login: (email, password) => {
        const normalized = normalizeEmail(email);
        const account = get().accounts.find((item) => item.email === normalized);
        if (!account || account.password !== password) {
          return { ok: false, error: 'invalidCredentials' };
        }
        const user = { ...account, email: normalized };
        set({ session: { mode: 'user', user }, hasCompletedOnboarding: true });
        return { ok: true, user };
      },
      register: (input) => {
        const normalized = normalizeEmail(input.email);
        if (get().accounts.some((item) => item.email === normalized)) {
          return { ok: false, error: 'emailTaken' };
        }
        const user: UserAccount = {
          id: `user_${Date.now().toString(36)}`,
          name: input.name.trim(),
          email: normalized,
          password: input.password,
          createdAt: Date.now(),
          roomType: input.roomType,
          roomNumber: input.roomNumber.trim(),
          checkIn: input.checkIn,
          checkOut: input.checkOut,
          guests: input.guests,
          board: input.board,
        };
        set({
          accounts: [user, ...get().accounts],
          session: { mode: 'user', user },
          hasCompletedOnboarding: true,
        });
        return { ok: true, user };
      },
      logout: () => set({ session: null }),
      resetOnboarding: () => set({ hasCompletedOnboarding: false, session: null }),
    }),
    {
      name: 'kelibia-beach-auth',
      version: AUTH_PERSIST_VERSION,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        hasCompletedOnboarding: state.hasCompletedOnboarding,
        session: state.session,
        accounts: state.accounts,
      }),
      migrate: (persisted, version) => {
        const saved = (persisted ?? {}) as Partial<AuthState>;
        if (version < AUTH_PERSIST_VERSION) {
          // v1 had no stay details on accounts and a different demo guest:
          // start clean so the new registration flow collects real stay data.
          return {
            ...saved,
            accounts: [DEMO_ACCOUNT],
            session: null,
            hasCompletedOnboarding: false,
          };
        }
        return saved;
      },
      merge: (persisted, current) => {
        const saved = (persisted ?? {}) as Partial<AuthState>;
        const savedAccounts = Array.isArray(saved.accounts) ? saved.accounts : [];
        const accounts = [
          DEMO_ACCOUNT,
          ...savedAccounts.filter((account) => !account.isDemo).map(normalizeAccount),
        ];
        let session: AuthSession = saved.session ?? null;
        if (session && session.mode === 'user') {
          const wantedId = session.user.id;
          const wantedEmail = session.user.email;
          const matched = accounts.find((account) => account.id === wantedId || account.email === wantedEmail);
          session = matched ? { mode: 'user', user: matched } : null;
        }
        return {
          ...current,
          ...saved,
          accounts,
          session,
          hydrated: true,
        };
      },
      onRehydrateStorage: () => (state, error) => {
        if (error) {
          state?.setHydrated(true);
          return;
        }
        state?.setHydrated(true);
      },
    },
  ),
);
