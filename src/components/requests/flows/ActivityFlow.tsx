import { Ionicons } from '@expo/vector-icons';
import { usePathname, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AnimatedList } from '@/components/AnimatedList';
import { AppText } from '@/components/AppText';
import { BottomSheet } from '@/components/BottomSheet';
import { Button } from '@/components/Button';
import { FormField } from '@/components/forms/FormField';
import { DateStrip } from '@/components/requests/DateStrip';
import { FlowError } from '@/components/requests/FlowError';
import { FlowHeader } from '@/components/requests/FlowHeader';
import { FlowSuccess, FlowSuccessActions } from '@/components/requests/FlowSuccess';
import { FlowSummary } from '@/components/requests/FlowSummary';
import { SelectableCard } from '@/components/requests/SelectableCard';
import { Stepper } from '@/components/requests/Stepper';
import { TimeSlotGrid } from '@/components/requests/TimeSlotGrid';
import type { FlowProps } from '@/components/requests/flowTypes';
import { bookableActivities, images } from '@/data';
import { useLocalized } from '@/hooks/useLocalized';
import { useRequestSubmit } from '@/hooks/useRequestSubmit';
import { useT } from '@/i18n';
import { getActivitySlots, isSlotDisabled } from '@/lib/bookingSlots';
import { buildDateRange, formatDateLong } from '@/lib/dates';
import { haptics } from '@/lib/haptics';
import { cleanNote } from '@/lib/validation';
import { useRequestStore } from '@/store/useRequestStore';
import { colors, radius, spacing } from '@/theme';
import type { RequestRecord } from '@/types/requests';

const NOTE_MAX = 200;
const TOTAL_STEPS = 2;

export function ActivityFlow({ visible, context, onClose }: FlowProps) {
  const t = useT();
  const { l, language } = useLocalized();
  const router = useRouter();
  const pathname = usePathname();
  const demoMode = useRequestStore((state) => state.demoMode);
  const { submitting, run } = useRequestSubmit();

  const [step, setStep] = useState(0);
  const [record, setRecord] = useState<RequestRecord | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activityId, setActivityId] = useState<string | null>(
    bookableActivities.some((item) => item.id === context.activityId) ? (context.activityId ?? null) : null,
  );
  const [dateKey, setDateKey] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [participants, setParticipants] = useState(1);
  const [note, setNote] = useState('');

  const dates = useMemo(() => buildDateRange(14, language), [language]);
  const activity = bookableActivities.find((item) => item.id === activityId) ?? null;
  const slots = useMemo(
    () => (activityId && dateKey ? getActivitySlots(activityId, dateKey) : []),
    [activityId, dateKey],
  );
  const hasFreeSlot = slots.some((slot) => !slot.disabled);

  const fail = (message: string) => {
    haptics.warning();
    setError(message);
  };

  const goNext = () => {
    setError(null);
    if (!activityId) return fail(t('flows.errors.activity'));
    setStep(1);
    return undefined;
  };

  const submit = () => {
    setError(null);
    if (!activityId || !dateKey || !time) return fail(t('flows.errors.required'));
    if (isSlotDisabled(slots, time)) return fail(t('flows.errors.slotUnavailable'));
    if (participants < 1 || participants > 6) return fail(t('flows.errors.participants'));
    run(
      {
        type: 'activity',
        payload: {
          kind: 'activity',
          activityId,
          date: dateKey,
          time,
          participants,
          note: cleanNote(note, NOTE_MAX),
        },
        totalTnd: (activity?.priceTnd ?? 0) * participants,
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
            label={step === 0 ? t('flows.continue') : t('flows.activity.confirm')}
            onPress={step === 0 ? goNext : submit}
            variant="gold"
            size="lg"
            icon={step === 0 ? 'arrow-forward' : 'trophy-outline'}
            fullWidth
            loading={submitting}
            haptic="press"
          />
        </>
      )}
    </View>
  );

  const totalTnd = (activity?.priceTnd ?? 0) * participants;

  return (
    <BottomSheet visible={visible} onClose={onClose} footer={footer} scrollKey={`${step}-${record ? 'done' : 'form'}`} contentContainerStyle={styles.content}>
      {record ? (
        <FlowSuccess
          record={record}
          title={t('flows.activity.successTitle')}
          message={t('flows.activity.successMessage')}
          demoMode={demoMode}
        />
      ) : (
        <>
          <FlowHeader
            step={step}
            total={TOTAL_STEPS}
            title={t('flows.activity.title')}
            subtitle={step === 0 ? t('flows.activity.subtitle') : t('flows.activity.stepSlot')}
            onBack={step > 0 ? () => { setError(null); setStep(0); } : undefined}
          />

          {step === 0 ? (
            <View style={styles.section}>
              <AppText variant="subtitle">{t('flows.activity.activityLabel')}</AppText>
              <AnimatedList
                data={bookableActivities}
                keyExtractor={(item) => item.id}
                initialDelay={40}
                stagger={50}
                style={styles.list}
                renderItem={(item) => (
                  <SelectableCard
                    title={l(item.name)}
                    description={l(item.description)}
                    meta={`${t('flows.minutes', { count: item.durationMin })} · ${item.priceTnd > 0 ? t('flows.tnd', { amount: item.priceTnd }) : t('flows.free')}`}
                    image={images[item.image]}
                    selected={activityId === item.id}
                    onPress={() => {
                      setActivityId(item.id);
                      setError(null);
                    }}
                  />
                )}
              />
            </View>
          ) : (
            <View style={styles.sections}>
              <View style={styles.section}>
                <AppText variant="subtitle">{t('flows.activity.dateLabel')}</AppText>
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
                <AppText variant="subtitle">{t('flows.activity.timeLabel')}</AppText>
                {dateKey && activityId ? (
                  hasFreeSlot ? (
                    <TimeSlotGrid
                      slots={slots}
                      selected={time}
                      onSelect={(value) => {
                        setTime(value);
                        setError(null);
                      }}
                      animationKey={`${activityId}-${dateKey}`}
                      emptyLabel={t('flows.activity.noSlots')}
                    />
                  ) : (
                    <View style={styles.infoNote}>
                      <Ionicons name="time-outline" size={17} color={colors.textMuted} />
                      <AppText variant="body" color={colors.textSecondary} style={styles.infoText}>
                        {t('flows.activity.noSlots')}
                      </AppText>
                    </View>
                  )
                ) : (
                  <View style={styles.infoNote}>
                    <Ionicons name="calendar-outline" size={17} color={colors.textMuted} />
                    <AppText variant="body" color={colors.textSecondary} style={styles.infoText}>
                      {t('flows.activity.dateLabel')}
                    </AppText>
                  </View>
                )}
              </View>

              <View style={styles.participantsCard}>
                <View style={styles.participantsText}>
                  <AppText variant="subtitle">{t('flows.activity.participantsLabel')}</AppText>
                  {activity ? (
                    <AppText variant="caption" color={colors.textMuted}>
                      {l(activity.location)}
                    </AppText>
                  ) : null}
                </View>
                <Stepper
                  value={participants}
                  min={1}
                  max={6}
                  onChange={(value) => {
                    setParticipants(value);
                    setError(null);
                  }}
                  label={t('requests.participants')}
                />
              </View>

              <FormField
                label={`${t('flows.activity.noteLabel')} · ${t('flows.optional')}`}
                value={note}
                onChangeText={setNote}
                placeholder={t('flows.activity.notePlaceholder')}
                icon="chatbubble-ellipses-outline"
                multiline
                maxLength={NOTE_MAX}
                showCounter
              />

              <FlowSummary
                title={t('flows.summary')}
                rows={[
                  { label: t('requests.activity'), value: activity ? l(activity.name) : '' },
                  { label: t('requests.date'), value: dateKey ? formatDateLong(dateKey, language) : '—' },
                  { label: t('requests.time'), value: time ?? '—' },
                  { label: t('requests.participants'), value: t('requests.participants', { count: participants }) },
                  ...(activity ? [{ label: t('requests.location'), value: l(activity.location) }] : []),
                ]}
                total={
                  totalTnd > 0
                    ? { label: t('requests.total'), value: t('flows.tnd', { amount: totalTnd }) }
                    : undefined
                }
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
  section: {
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  sections: {
    gap: spacing.xl,
    marginTop: spacing.xs,
  },
  list: {
    gap: spacing.sm,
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
  participantsCard: {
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
  participantsText: {
    flex: 1,
    minWidth: 120,
    gap: 2,
  },
});
