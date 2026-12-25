import { Ionicons } from '@expo/vector-icons';
import { usePathname, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { AppText } from '@/components/AppText';
import { BottomSheet } from '@/components/BottomSheet';
import { Button } from '@/components/Button';
import { SmartImage } from '@/components/SmartImage';
import { DateStrip } from '@/components/requests/DateStrip';
import { FlowError } from '@/components/requests/FlowError';
import { FlowHeader } from '@/components/requests/FlowHeader';
import { FlowSuccess, FlowSuccessActions } from '@/components/requests/FlowSuccess';
import { FlowSummary } from '@/components/requests/FlowSummary';
import { ChoiceTile } from '@/components/requests/SelectableCard';
import { Stepper } from '@/components/requests/Stepper';
import type { FlowProps } from '@/components/requests/flowTypes';
import { bedTypes, images, sunbedSessions, sunbedZones, type SunbedZoneOption } from '@/data';
import { useLocalized } from '@/hooks/useLocalized';
import { useRequestSubmit } from '@/hooks/useRequestSubmit';
import { useT } from '@/i18n';
import { getSunbedSessionAvailability } from '@/lib/bookingSlots';
import { buildDateRange, formatDateLong } from '@/lib/dates';
import { haptics } from '@/lib/haptics';
import { useRequestStore } from '@/store/useRequestStore';
import { colors, durations, easings, motion, radius, spacing } from '@/theme';
import type {
  BedTypeId,
  RequestRecord,
  SunbedSessionId,
  SunbedZoneId,
} from '@/types/requests';

const TOTAL_STEPS = 2;

export function SunbedFlow({ visible, context, onClose }: FlowProps) {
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
  const [zone, setZone] = useState<SunbedZoneId | null>(context.zone === 'pool' || context.zone === 'beach' ? context.zone : null);
  const [bedType, setBedType] = useState<BedTypeId>('sunbed');
  const [dateKey, setDateKey] = useState<string | null>(null);
  const [session, setSession] = useState<SunbedSessionId | null>(null);
  const [guests, setGuests] = useState(2);

  const dates = useMemo(() => buildDateRange(14, language), [language]);
  const bed = bedTypes.find((item) => item.id === bedType) ?? bedTypes[0];
  const zoneOption = sunbedZones.find((item) => item.id === zone) ?? null;
  const sessionOption = sunbedSessions.find((item) => item.id === session) ?? null;
  const availability = useMemo(
    () => (dateKey ? getSunbedSessionAvailability(dateKey) : { morning: true, afternoon: true, fullDay: true }),
    [dateKey],
  );

  const innerWidth = Math.min(width, 640) - spacing.xl * 2;
  const zoneWidth = Math.floor((innerWidth - spacing.sm) / 2);
  const tileWidth = Math.floor((innerWidth - spacing.sm) / 2);
  const sessionWidth = Math.floor((innerWidth - spacing.sm * 2) / 3);

  const fail = (message: string) => {
    haptics.warning();
    setError(message);
  };

  const goNext = () => {
    setError(null);
    if (!zone) return fail(t('flows.errors.zone'));
    setStep(1);
    return undefined;
  };

  const submit = () => {
    setError(null);
    if (!zone) return fail(t('flows.errors.zone'));
    if (!dateKey) return fail(t('flows.errors.date'));
    if (!session || !availability[session]) return fail(t('flows.errors.time'));
    if (guests < 1 || guests > bed.capacity) return fail(t('flows.errors.guests'));
    run(
      {
        type: 'sunbed',
        payload: { kind: 'sunbed', zone, bedType, date: dateKey, session, guests },
        totalTnd: bed.priceTnd,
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
            label={step === 0 ? t('flows.continue') : t('flows.sunbed.confirm')}
            onPress={step === 0 ? goNext : submit}
            variant="gold"
            size="lg"
            icon={step === 0 ? 'arrow-forward' : 'sunny-outline'}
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
          title={t('flows.sunbed.successTitle')}
          message={t('flows.sunbed.successMessage')}
          demoMode={demoMode}
        />
      ) : (
        <>
          <FlowHeader
            step={step}
            total={TOTAL_STEPS}
            title={t('flows.sunbed.title')}
            subtitle={step === 0 ? t('flows.sunbed.stepSpot') : t('flows.sunbed.stepTime')}
            onBack={step > 0 ? () => { setError(null); setStep(0); } : undefined}
          />

          {step === 0 ? (
            <View style={styles.sections}>
              <View style={styles.section}>
                <AppText variant="subtitle">{t('flows.sunbed.zoneLabel')}</AppText>
                <View style={styles.zoneRow}>
                  {sunbedZones.map((option) => (
                    <ZoneCard
                      key={option.id}
                      option={option}
                      title={l(option.name)}
                      description={l(option.description)}
                      selected={zone === option.id}
                      onPress={() => {
                        setZone(option.id);
                        setError(null);
                      }}
                      width={zoneWidth}
                    />
                  ))}
                </View>
              </View>

              <View style={styles.section}>
                <AppText variant="subtitle">{t('flows.sunbed.bedLabel')}</AppText>
                <View style={styles.tilesWrap}>
                  {bedTypes.map((option) => (
                    <ChoiceTile
                      key={option.id}
                      label={l(option.name)}
                      description={l(option.description)}
                      icon={option.icon}
                      selected={bedType === option.id}
                      onPress={() => {
                        setBedType(option.id);
                        setGuests((current) => Math.min(current, option.capacity));
                        setError(null);
                      }}
                      style={{ width: tileWidth }}
                    />
                  ))}
                </View>
              </View>
            </View>
          ) : (
            <View style={styles.sections}>
              <View style={styles.section}>
                <AppText variant="subtitle">{t('flows.sunbed.dateLabel')}</AppText>
                <DateStrip
                  dates={dates}
                  selected={dateKey}
                  onSelect={(key) => {
                    setDateKey(key);
                    setSession(null);
                    setError(null);
                  }}
                />
              </View>

              <View style={styles.section}>
                <AppText variant="subtitle">{t('flows.sunbed.sessionLabel')}</AppText>
                <View style={styles.sessionRow}>
                  {sunbedSessions.map((option) => {
                    const available = Boolean(dateKey) && availability[option.id];
                    return (
                      <ChoiceTile
                        key={option.id}
                        label={l(option.name)}
                        description={l(option.time)}
                        icon={option.icon}
                        centered
                        selected={session === option.id}
                        disabled={!available}
                        onPress={() => {
                          setSession(option.id);
                          setError(null);
                        }}
                        style={{ width: sessionWidth }}
                      />
                    );
                  })}
                </View>
              </View>

              <View style={styles.guestsCard}>
                <View style={styles.guestsText}>
                  <AppText variant="subtitle">{t('flows.sunbed.guestsLabel')}</AppText>
                  <AppText variant="caption" color={colors.textMuted}>
                    {t('flows.sunbed.capacityHint', { count: bed.capacity })}
                  </AppText>
                </View>
                <Stepper
                  value={guests}
                  min={1}
                  max={bed.capacity}
                  onChange={(value) => {
                    setGuests(value);
                    setError(null);
                  }}
                  label={t('requests.guests')}
                />
              </View>

              <FlowSummary
                title={t('flows.summary')}
                rows={[
                  { label: t('requests.zone'), value: zoneOption ? l(zoneOption.name) : '' },
                  { label: t('requests.bedType'), value: l(bed.name) },
                  { label: t('requests.date'), value: dateKey ? formatDateLong(dateKey, language) : '—' },
                  {
                    label: t('requests.session'),
                    value: sessionOption ? `${l(sessionOption.name)} · ${l(sessionOption.time)}` : '—',
                  },
                  { label: t('requests.guests'), value: t('requests.guestsCount', { count: guests }) },
                ]}
                total={
                  bed.priceTnd > 0
                    ? { label: t('requests.total'), value: t('flows.tnd', { amount: bed.priceTnd }) }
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

interface ZoneCardProps {
  option: SunbedZoneOption;
  title: string;
  description: string;
  selected: boolean;
  onPress: () => void;
  width: number;
}

function ZoneCard({ option, title, description, selected, onPress, width }: ZoneCardProps) {
  const reduceMotion = useReducedMotion();
  const progress = useSharedValue(selected ? 1 : 0);
  const pressed = useSharedValue(0);

  useEffect(() => {
    progress.value = reduceMotion
      ? selected
        ? 1
        : 0
      : withTiming(selected ? 1 : 0, { duration: durations.base, easing: easings.emphasized });
  }, [progress, reduceMotion, selected]);

  const animatedStyle = useAnimatedStyle(() => ({
    borderColor: interpolateColor(progress.value, [0, 1], [colors.border, colors.accent]),
    transform: [{ scale: (1 - pressed.value * 0.03) * (1 + progress.value * 0.012) }],
  }));

  return (
    <Pressable
      onPress={() => {
        haptics.select();
        onPress();
      }}
      onPressIn={() => {
        pressed.value = reduceMotion ? 0.5 : withSpring(1, motion.springs.press);
      }}
      onPressOut={() => {
        pressed.value = reduceMotion ? 0 : withSpring(0, motion.springs.press);
      }}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={`${title}. ${description}`}
      style={{ width }}
    >
      <Animated.View style={[styles.zoneCard, animatedStyle]}>
        <View style={styles.zoneImageWrap}>
          <SmartImage source={images[option.image]} style={styles.zoneImage} />
          <View style={[styles.zoneCheck, selected && styles.zoneCheckSelected]}>
            {selected ? <Ionicons name="checkmark" size={14} color={colors.gold300} /> : null}
          </View>
        </View>
        <View style={styles.zoneText}>
          <View style={styles.zoneTitleRow}>
            <Ionicons name={option.icon} size={16} color={selected ? colors.accentStrong : colors.textMuted} />
            <AppText variant="title" style={styles.zoneTitle} numberOfLines={1}>
              {title}
            </AppText>
          </View>
          <AppText variant="caption" color={colors.textSecondary} numberOfLines={3}>
            {description}
          </AppText>
        </View>
      </Animated.View>
    </Pressable>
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
  zoneRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  zoneCard: {
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    overflow: 'hidden',
  },
  zoneImageWrap: {
    padding: 6,
    paddingBottom: 0,
  },
  zoneImage: {
    height: 104,
    borderRadius: radius.lg,
  },
  zoneCheck: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.glassBorderLight,
    backgroundColor: colors.glassLightStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  zoneCheckSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  zoneText: {
    padding: spacing.md,
    gap: 4,
  },
  zoneTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  zoneTitle: {
    flexShrink: 1,
  },
  tilesWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  sessionRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  guestsCard: {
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
  guestsText: {
    flex: 1,
    minWidth: 120,
    gap: 2,
  },
});
