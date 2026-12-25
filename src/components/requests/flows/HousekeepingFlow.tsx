import { Ionicons } from '@expo/vector-icons';
import { usePathname, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';

import { AnimatedList } from '@/components/AnimatedList';
import { AppText } from '@/components/AppText';
import { BottomSheet } from '@/components/BottomSheet';
import { Button } from '@/components/Button';
import { FormField } from '@/components/forms/FormField';
import { FlowError } from '@/components/requests/FlowError';
import { FlowHeader } from '@/components/requests/FlowHeader';
import { FlowSuccess, FlowSuccessActions } from '@/components/requests/FlowSuccess';
import { ChoiceTile } from '@/components/requests/SelectableCard';
import { Stepper } from '@/components/requests/Stepper';
import type { FlowProps } from '@/components/requests/flowTypes';
import { housekeepingItems, housekeepingTimes, timePreferenceOptions } from '@/data';
import { useLocalized } from '@/hooks/useLocalized';
import { useRequestSubmit } from '@/hooks/useRequestSubmit';
import { useT } from '@/i18n';
import { haptics } from '@/lib/haptics';
import { cleanNote } from '@/lib/validation';
import { useRequestStore } from '@/store/useRequestStore';
import { colors, radius, spacing } from '@/theme';
import type { HousekeepingItemId, RequestRecord, TimePreference } from '@/types/requests';

const NOTE_MAX = 200;

const EMPTY_QUANTITIES: Record<HousekeepingItemId, number> = {
  towels: 0,
  robe: 0,
  pillows: 0,
  sheets: 0,
};

export function HousekeepingFlow({ visible, onClose }: FlowProps) {
  const t = useT();
  const { l } = useLocalized();
  const router = useRouter();
  const pathname = usePathname();
  const { width } = useWindowDimensions();
  const demoMode = useRequestStore((state) => state.demoMode);
  const { submitting, run } = useRequestSubmit();

  const [record, setRecord] = useState<RequestRecord | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [quantities, setQuantities] = useState<Record<HousekeepingItemId, number>>(EMPTY_QUANTITIES);
  const [timePreference, setTimePreference] = useState<TimePreference>('now');
  const [note, setNote] = useState('');

  const totalSelected = useMemo(
    () => Object.values(quantities).reduce((sum, quantity) => sum + quantity, 0),
    [quantities],
  );
  const timeOptions = useMemo(
    () => timePreferenceOptions.filter((option) => housekeepingTimes.includes(option.id)),
    [],
  );
  const tileWidth = Math.floor((Math.min(width, 640) - spacing.xl * 2 - spacing.sm) / 2);

  const submit = () => {
    setError(null);
    const items = housekeepingItems
      .map((item) => ({ id: item.id, quantity: quantities[item.id] }))
      .filter((entry) => entry.quantity > 0);
    if (items.length === 0) {
      haptics.warning();
      setError(t('flows.housekeeping.errorItem'));
      return;
    }
    run(
      {
        type: 'housekeeping',
        payload: {
          kind: 'housekeeping',
          items,
          timePreference,
          note: cleanNote(note, NOTE_MAX),
        },
      },
      setRecord,
    );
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
            label={t('flows.housekeeping.confirm')}
            onPress={submit}
            variant="gold"
            size="lg"
            icon="sparkles-outline"
            fullWidth
            loading={submitting}
            haptic="press"
          />
        </>
      )}
    </View>
  );

  return (
    <BottomSheet visible={visible} onClose={onClose} footer={footer} scrollKey={record ? 'done' : 'form'} contentContainerStyle={styles.content}>
      {record ? (
        <FlowSuccess
          record={record}
          title={t('flows.housekeeping.successTitle')}
          message={t('flows.housekeeping.successMessage')}
          demoMode={demoMode}
        />
      ) : (
        <>
          <FlowHeader
            step={0}
            total={1}
            title={t('flows.housekeeping.title')}
            subtitle={t('flows.housekeeping.subtitle')}
          />

          <View style={styles.section}>
            <AppText variant="subtitle">{t('flows.housekeeping.itemsLabel')}</AppText>
            <AnimatedList
              data={housekeepingItems}
              keyExtractor={(item) => item.id}
              initialDelay={40}
              stagger={55}
              style={styles.list}
              renderItem={(item) => {
                const quantity = quantities[item.id];
                return (
                  <View style={[styles.itemCard, quantity > 0 && styles.itemCardActive]}>
                    <View style={[styles.itemIcon, quantity > 0 && styles.itemIconActive]}>
                      <Ionicons name={item.icon} size={20} color={quantity > 0 ? colors.gold300 : colors.accentStrong} />
                    </View>
                    <View style={styles.itemText}>
                      <AppText variant="title" style={styles.itemTitle}>
                        {l(item.name)}
                      </AppText>
                      <AppText variant="caption" color={colors.textSecondary} numberOfLines={2}>
                        {l(item.description)}
                      </AppText>
                    </View>
                    <Stepper
                      value={quantity}
                      min={0}
                      max={item.max}
                      size="sm"
                      label={l(item.name)}
                      onChange={(value) => {
                        setQuantities((current) => ({ ...current, [item.id]: value }));
                        setError(null);
                      }}
                    />
                  </View>
                );
              }}
            />
            {totalSelected > 0 ? (
              <AppText variant="caption" color={colors.accentStrong}>
                {t('requests.itemsCount', { count: totalSelected })}
              </AppText>
            ) : null}
          </View>

          <View style={styles.section}>
            <AppText variant="subtitle">{t('flows.housekeeping.timeLabel')}</AppText>
            <View style={styles.tilesWrap}>
              {timeOptions.map((option) => (
                <ChoiceTile
                  key={option.id}
                  label={l(option.name)}
                  icon={option.icon}
                  selected={timePreference === option.id}
                  onPress={() => setTimePreference(option.id as TimePreference)}
                  style={{ width: tileWidth }}
                />
              ))}
            </View>
          </View>

          <FormField
            label={`${t('flows.noteLabel')} · ${t('flows.optional')}`}
            value={note}
            onChangeText={setNote}
            placeholder={t('flows.notePlaceholder')}
            icon="chatbubble-ellipses-outline"
            multiline
            maxLength={NOTE_MAX}
            showCounter
          />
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
  list: {
    gap: spacing.sm,
  },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  itemCardActive: {
    borderColor: colors.accent,
    backgroundColor: colors.surfaceElevated,
  },
  itemIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentSoft,
  },
  itemIconActive: {
    backgroundColor: colors.primary,
  },
  itemText: {
    flex: 1,
    gap: 1,
  },
  itemTitle: {
    fontSize: 15,
    lineHeight: 20,
  },
  tilesWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
});
