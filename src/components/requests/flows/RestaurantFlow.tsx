import { Ionicons } from '@expo/vector-icons';
import { usePathname, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';

import { AppText } from '@/components/AppText';
import { BottomSheet } from '@/components/BottomSheet';
import { Button } from '@/components/Button';
import { FormField } from '@/components/forms/FormField';
import { ChoiceTile } from '@/components/requests/SelectableCard';
import { DateStrip } from '@/components/requests/DateStrip';
import { FlowError } from '@/components/requests/FlowError';
import { FlowHeader } from '@/components/requests/FlowHeader';
import { FlowSuccess, FlowSuccessActions } from '@/components/requests/FlowSuccess';
import { FlowSummary } from '@/components/requests/FlowSummary';
import { Stepper } from '@/components/requests/Stepper';
import { TimeSlotGrid } from '@/components/requests/TimeSlotGrid';
import type { FlowProps } from '@/components/requests/flowTypes';
import { diningVenues } from '@/data';
import { useLocalized } from '@/hooks/useLocalized';
import { useRequestSubmit } from '@/hooks/useRequestSubmit';
import { useT } from '@/i18n';
import { getReservationSlots, isSlotDisabled } from '@/lib/bookingSlots';
import { buildDateRange, formatDateLong } from '@/lib/dates';
import { haptics } from '@/lib/haptics';
import { cleanNote } from '@/lib/validation';
import { useRequestStore } from '@/store/useRequestStore';
import { colors, radius, spacing } from '@/theme';
import type { RequestRecord } from '@/types/requests';

const NOTE_MAX = 200;
const TOTAL_STEPS = 2;

export function RestaurantFlow({ visible, context, onClose }: FlowProps) {
  const t = useT();
  const { l, language } = useLocalized();
  const router = useRouter();
  const pathname = usePathname();
  const { width } = useWindowDimensions();
  const demoMode = useRequestStore((state) => state.demoMode);
  const { submitting, run } = useRequestSubmit();

  const [step, setStep] = useState(0);
  const [record, setRecord] = useState<RequestRecord | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [venueId, setVenueId] = useState<string | null>(
    diningVenues.some((venue) => venue.id === context.venueId) ? (context.venueId ?? null) : null,
  );
  const [dateKey, setDateKey] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [partySize, setPartySize] = useState(2);
  const [specialRequests, setSpecialRequests] = useState('');

  const dates = useMemo(() => buildDateRange(14, language), [language]);
  const venue = diningVenues.find((item) => item.id === venueId) ?? null;
  const slots = useMemo(
    () => (venueId && dateKey ? getReservationSlots(venueId, dateKey) : []),
    [dateKey, venueId],
  );
  const hasFreeSlot = slots.some((slot) => !slot.disabled);
  const venueTileWidth = Math.min(168, Math.max(146, width * 0.4));

  const fail = (message: string) => {
    haptics.warning();
    setError(message);
  };

  const goNext = () => {
    setError(null);
    if (!venueId) return fail(t('flows.errors.venue'));
    if (!dateKey) return fail(t('flows.errors.date'));
    if (!time) return fail(t('flows.errors.time'));
    if (isSlotDisabled(slots, time)) return fail(t('flows.errors.slotUnavailable'));
    setStep(1);
    return undefined;
  };

  const submit = () => {
    setError(null);
    if (!venueId || !dateKey || !time) return fail(t('flows.errors.required'));
    if (partySize < 1 || partySize > 12) return fail(t('flows.errors.partySize'));
    run(
      {
        type: 'restaurant',
        payload: {
          kind: 'restaurant',
          venueId,
          date: dateKey,
          time,
          partySize,
          specialRequests: cleanNote(specialRequests, NOTE_MAX),
        },
      },
      setRecord,
    );
    return undefined;
  };

  const goToRequests = () => {
    onClose();
    if (pathname !== '/requests') router.push('/requests');
  };

  const footer = (
    <View style={styles.footer}>
      {record ? (
        <FlowSuccessActions onViewRequests={goToRequests} onDone={onClose} />
      ) : (
        <>
          <FlowError message={error} />
          <Button
            label={step === 0 ? t('flows.continue') : t('flows.restaurant.confirm')}
            onPress={step === 0 ? goNext : submit}
            variant="gold"
            size="lg"
            icon={step === 0 ? 'arrow-forward' : 'checkmark-circle-outline'}
            fullWidth
            loading={submitting}
            haptic="press"
          />
        </>
      )}
    </View>
  );

  return (
    <BottomSheet visible={visible} onClose={onClose} footer={footer} scrollKey={`${step}-${record ? 'done' : 'form'}`} contentContainerStyle={styles.content}>
      {record ? (
        <FlowSuccess
          record={record}
          title={t('flows.restaurant.successTitle')}
          message={t('flows.restaurant.successMessage')}
          demoMode={demoMode}
        />
      ) : (
        <>
          <FlowHeader
            step={step}
            total={TOTAL_STEPS}
            title={t('flows.restaurant.title')}
            subtitle={step === 0 ? t('flows.restaurant.subtitle') : t('flows.restaurant.stepDetails')}
            onBack={step > 0 ? () => { setError(null); setStep(0); } : undefined}
          />

          {step === 0 ? (
            <View style={styles.sections}>
              <View style={styles.section}>
                <AppText variant="subtitle">{t('flows.restaurant.venueLabel')}</AppText>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.venueRow}>
                  {diningVenues.map((item) => (
                    <ChoiceTile
                      key={item.id}
                      label={l(item.title)}
                      description={l(item.eyebrow)}
                      icon={item.icon}
                      selected={venueId === item.id}
                      onPress={() => {
                        setVenueId(item.id);
                        setTime(null);
                        setError(null);
                      }}
                      style={{ width: venueTileWidth }}
                    />
                  ))}
                </ScrollView>
              </View>

              <View style={styles.section}>
                <AppText variant="subtitle">{t('flows.restaurant.dateLabel')}</AppText>
                <DateStrip
                  dates={dates}
                  selected={dateKey}
                  onSelect={(key) => {
                    setDateKey(key);
                    setTime(null);
                    setError(null);
                  }}
                />
              </View>

              <View style={styles.section}>
                <AppText variant="subtitle">{t('flows.restaurant.timeLabel')}</AppText>
                {venueId && dateKey ? (
                  hasFreeSlot ? (
                    <TimeSlotGrid
                      slots={slots}
                      selected={time}
                      onSelect={(value) => {
                        setTime(value);
                        setError(null);
                      }}
                      animationKey={`${venueId}-${dateKey}`}
                      emptyLabel={t('flows.restaurant.noSlots')}
                    />
                  ) : (
                    <View style={styles.infoNote}>
                      <Ionicons name="moon-outline" size={17} color={colors.textMuted} />
                      <AppText variant="body" color={colors.textSecondary} style={styles.infoText}>
                        {t('flows.restaurant.noSlots')}
                      </AppText>
                    </View>
                  )
                ) : (
                  <View style={styles.infoNote}>
                    <Ionicons name="restaurant-outline" size={17} color={colors.textMuted} />
                    <AppText variant="body" color={colors.textSecondary} style={styles.infoText}>
                      {t('flows.restaurant.slotsHint')}
                    </AppText>
                  </View>
                )}
              </View>
            </View>
          ) : (
            <View style={styles.sections}>
              <View style={styles.partyCard}>
                <View style={styles.partyIcon}>
                  <Ionicons name="people-outline" size={21} color={colors.accentStrong} />
                </View>
                <AppText variant="subtitle" style={styles.partyLabel}>
                  {t('flows.restaurant.partyLabel')}
                </AppText>
                <Stepper
                  value={partySize}
                  min={1}
                  max={12}
                  onChange={(value) => {
                    setPartySize(value);
                    setError(null);
                  }}
                  label={t('requests.guests')}
                />
              </View>

              <FormField
                label={`${t('flows.restaurant.specialLabel')} · ${t('flows.optional')}`}
                value={specialRequests}
                onChangeText={(value) => {
                  setSpecialRequests(value);
                  setError(null);
                }}
                placeholder={t('flows.restaurant.specialPlaceholder')}
                icon="chatbubble-ellipses-outline"
                multiline
                maxLength={NOTE_MAX}
                showCounter
              />

              <FlowSummary
                title={t('flows.summary')}
                rows={[
                  { label: t('requests.venue'), value: venue ? l(venue.title) : '' },
                  { label: t('requests.date'), value: dateKey ? formatDateLong(dateKey, language) : '' },
                  { label: t('requests.time'), value: time ?? '' },
                  { label: t('requests.guests'), value: t('requests.partyOf', { count: partySize }) },
                  ...(specialRequests.trim()
                    ? [{ label: t('requests.specialRequests'), value: specialRequests.trim() }]
                    : []),
                ]}
              />
            </View>
          )}
        </>
      )}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: spacing['2xl'],
    gap: spacing.lg,
  },
  footer: {
    gap: spacing.sm,
  },
  sections: {
    gap: spacing.xl,
    marginTop: spacing.xs,
  },
  section: {
    gap: spacing.sm,
  },
  venueRow: {
    gap: spacing.sm,
    paddingVertical: spacing.xs,
    paddingRight: spacing.xs,
  },
  infoNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceMuted,
  },
  infoText: {
    flex: 1,
  },
  partyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  partyIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentSoft,
  },
  partyLabel: {
    flex: 1,
    minWidth: 120,
  },
});
