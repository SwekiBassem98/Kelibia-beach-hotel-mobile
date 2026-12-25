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
import { TimeSlotGrid } from '@/components/requests/TimeSlotGrid';
import type { FlowProps } from '@/components/requests/flowTypes';
import { spaTreatments } from '@/data';
import { useLocalized } from '@/hooks/useLocalized';
import { useRequestSubmit } from '@/hooks/useRequestSubmit';
import { useT } from '@/i18n';
import { getSpaSlots, isSlotDisabled } from '@/lib/bookingSlots';
import { buildDateRange, formatDateLong } from '@/lib/dates';
import { haptics } from '@/lib/haptics';
import { cleanNote } from '@/lib/validation';
import { useRequestStore } from '@/store/useRequestStore';
import { colors, radius, spacing } from '@/theme';
import type { RequestRecord } from '@/types/requests';

const NOTE_MAX = 200;
const TOTAL_STEPS = 2;

export function SpaFlow({ visible, context, onClose }: FlowProps) {
  const t = useT();
  const { l, language } = useLocalized();
  const router = useRouter();
  const pathname = usePathname();
  const demoMode = useRequestStore((state) => state.demoMode);
  const { submitting, run } = useRequestSubmit();

  const [step, setStep] = useState(0);
  const [record, setRecord] = useState<RequestRecord | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [treatmentId, setTreatmentId] = useState<string | null>(
    spaTreatments.some((item) => item.id === context.treatmentId) ? (context.treatmentId ?? null) : null,
  );
  const [dateKey, setDateKey] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [preferences, setPreferences] = useState('');

  const dates = useMemo(() => buildDateRange(14, language), [language]);
  const treatment = spaTreatments.find((item) => item.id === treatmentId) ?? null;
  const slots = useMemo(() => (dateKey ? getSpaSlots(dateKey) : []), [dateKey]);

  const fail = (message: string) => {
    haptics.warning();
    setError(message);
  };

  const goNext = () => {
    setError(null);
    if (!treatmentId) return fail(t('flows.errors.treatment'));
    setStep(1);
    return undefined;
  };

  const submit = () => {
    setError(null);
    if (!treatmentId || !dateKey || !time) return fail(t('flows.errors.required'));
    if (isSlotDisabled(slots, time)) return fail(t('flows.errors.slotUnavailable'));
    run(
      {
        type: 'spa',
        payload: {
          kind: 'spa',
          treatmentId,
          date: dateKey,
          time,
          specialRequests: cleanNote(preferences, NOTE_MAX),
        },
        totalTnd: treatment?.priceTnd,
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
            label={step === 0 ? t('flows.continue') : t('flows.spa.confirm')}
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
          title={t('flows.spa.successTitle')}
          message={t('flows.spa.successMessage')}
          demoMode={demoMode}
        />
      ) : (
        <>
          <FlowHeader
            step={step}
            total={TOTAL_STEPS}
            title={t('flows.spa.title')}
            subtitle={step === 0 ? t('flows.spa.subtitle') : t('flows.spa.stepSlot')}
            onBack={step > 0 ? () => { setError(null); setStep(0); } : undefined}
          />

          {step === 0 ? (
            <View style={styles.section}>
              <AppText variant="subtitle">{t('flows.spa.treatmentLabel')}</AppText>
              <AnimatedList
                data={spaTreatments}
                keyExtractor={(item) => item.id}
                initialDelay={40}
                stagger={55}
                style={styles.list}
                renderItem={(item) => (
                  <SelectableCard
                    title={l(item.name)}
                    description={l(item.description)}
                    meta={`${t('flows.minutes', { count: item.durationMin })} · ${t('flows.tnd', { amount: item.priceTnd })}`}
                    icon={item.icon}
                    badge={item.tag ? l(item.tag) : undefined}
                    selected={treatmentId === item.id}
                    onPress={() => {
                      setTreatmentId(item.id);
                      setError(null);
                    }}
                  />
                )}
              />
            </View>
          ) : (
            <View style={styles.sections}>
              <View style={styles.section}>
                <AppText variant="subtitle">{t('flows.spa.dateLabel')}</AppText>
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
                <AppText variant="subtitle">{t('flows.spa.timeLabel')}</AppText>
                {dateKey ? (
                  <TimeSlotGrid
                    slots={slots}
                    selected={time}
                    onSelect={(value) => {
                      setTime(value);
                      setError(null);
                    }}
                    animationKey={dateKey}
                    emptyLabel={t('flows.spa.noSlots')}
                  />
                ) : (
                  <View style={styles.infoNote}>
                    <AppText variant="body" color={colors.textSecondary}>
                      {t('flows.spa.slotsHint')}
                    </AppText>
                  </View>
                )}
              </View>

              <FormField
                label={`${t('flows.spa.noteLabel')} · ${t('flows.optional')}`}
                value={preferences}
                onChangeText={setPreferences}
                placeholder={t('flows.spa.notePlaceholder')}
                icon="options-outline"
                multiline
                maxLength={NOTE_MAX}
                showCounter
              />

              <FlowSummary
                title={t('flows.summary')}
                rows={[
                  { label: t('requests.treatment'), value: treatment ? l(treatment.name) : '' },
                  { label: t('requests.date'), value: dateKey ? formatDateLong(dateKey, language) : '' },
                  { label: t('requests.time'), value: time ?? '' },
                  ...(treatment
                    ? [{ label: t('requests.duration'), value: t('flows.minutes', { count: treatment.durationMin }) }]
                    : []),
                ]}
                total={
                  treatment && treatment.priceTnd > 0
                    ? { label: t('requests.total'), value: t('flows.tnd', { amount: treatment.priceTnd }) }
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
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceMuted,
  },
});
