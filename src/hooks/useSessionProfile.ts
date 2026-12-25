import { guest } from '@/data';
import { getBoardOption, getRoomTypeOption } from '@/data/stay';
import { useLocalized } from '@/hooks/useLocalized';
import { useT } from '@/i18n';
import { formatDateLong, parseDateKey, todayKey } from '@/lib/dates';
import { useAuthStore } from '@/store/useAuthStore';

/** Whole nights between two YYYY-MM-DD days (at least 1). */
export function stayNights(checkIn: string, checkOut: string): number {
  const start = parseDateKey(checkIn).getTime();
  const end = parseDateKey(checkOut).getTime();
  return Math.max(1, Math.round((end - start) / 86400000));
}

/**
 * Single source of truth for who is staying and what the app should display.
 * Signed-in accounts use the stay details captured at registration; guests get
 * an explicit guest state with no invented room, dates or occupancy.
 */
export function useSessionProfile() {
  const t = useT();
  const { l, language } = useLocalized();
  const session = useAuthStore((state) => state.session);
  const user = session?.mode === 'user' ? session.user : null;
  const isGuest = !user;

  const room = user ? getRoomTypeOption(user.roomType) : undefined;
  const board = user ? getBoardOption(user.board) : undefined;
  const nights = user ? stayNights(user.checkIn, user.checkOut) : 0;

  let stayStatus = '';
  if (user) {
    const today = todayKey();
    if (today < user.checkIn) stayStatus = t('profile.stay.upcoming');
    else if (today >= user.checkOut) stayStatus = t('profile.stay.completed');
    else stayStatus = guest.stayStatus[language];
  }

  const name = user ? user.name : t('auth.guestName');
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const initials = (parts.slice(0, 2).map((part) => part[0]).join('') || 'KB').toUpperCase();
  const memberId = isGuest
    ? 'KB-GUEST'
    : user?.isDemo
      ? guest.memberId
      : `KB-${user.id.replace('user_', '').slice(-6).toUpperCase()}`;

  return {
    isGuest,
    user,
    name,
    firstName: parts[0] ?? name,
    initials,
    tier: isGuest ? t('auth.guestTier') : l(guest.tier),
    memberId,
    roomName: user && room ? l(room.name) : '',
    roomView: user && room ? l(room.view) : '',
    roomNumber: user ? user.roomNumber : '',
    building: user && room ? l(room.view) : '',
    checkIn: user ? formatDateLong(user.checkIn, language) : '',
    checkOut: user ? formatDateLong(user.checkOut, language) : '',
    nights,
    guests: user ? t('profile.stay.guestsCount', { count: user.guests }) : '',
    board: board ? l(board.name) : '',
    stayStatus,
  };
}
