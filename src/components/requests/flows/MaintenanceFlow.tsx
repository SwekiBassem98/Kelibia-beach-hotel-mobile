import { usePathname, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';

import { AppText } from '@/components/AppText';
import { BottomSheet } from '@/components/BottomSheet';
import { Button } from '@/components/Button';
import { FormField } from '@/components/forms/FormField';
import { FlowError } from '@/components/requests/FlowError';
import { FlowHeader } from '@/components/requests/FlowHeader';
import { FlowSuccess, FlowSuccessActions } from '@/components/requests/FlowSuccess';
import { ChoiceTile } from '@/components/requests/SelectableCard';
import type { FlowProps } from '@/components/requests/flowTypes';
import {
  maintenanceCategories,
  maintenanceUrgencyOptions,
  maintenanceVisitTimes,
  timePreferenceOptions,
} from '@/data';
import { useLocalized } from '@/hooks/useLocalized';
import { useRequestSubmit } from '@/hooks/useRequestSubmit';
import { useT } from '@/i18n';
import { haptics } from '@/lib/haptics';
import { useRequestStore } from '@/store/useRequestStore';
import { spacing } from '@/theme';
import type {
  MaintenanceCategoryId,
  MaintenanceUrgency,
  RequestRecord,
  TimePreference,
} from '@/types/requests';

const DESCRIPTION_MAX = 300;
const DESCRIPTION_MIN = 8;

export function MaintenanceFlow({ visible, onClose }: FlowProps) {
  const t = useT();
  const { l } = useLocalized();
  const router = useRouter();
  const pathname = usePathname();
  const { width } = useWindowDimensions();
  const demoMode = useRequestStore((state) => state.demoMode);
  const { submitting, run } = useRequestSubmit();

  const [record, setRecord] = useState<RequestRecord | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [category, setCategory] = useState<MaintenanceCategoryId | null>(null);
  const [urgency, setUrgency] = useState<MaintenanceUrgency>('standard');
  const [description, setDescription] = useState('');
  const [visitTime, setVisitTime] = useState<Exclude<TimePreference, 'turndown'>>('now');

  const tileWidth = Math.floor((Math.min(width, 640) - spacing.xl * 2 - spacing.sm) / 2);
  const visitOptions = useMemo(
    () => timePreferenceOptions.filter((option) => maintenanceVisitTimes.includes(option.id as Exclude<TimePreference, 'turndown'>)),
    [],
  );

  const submit = () => {
    setError(null);
    if (!category) {
      haptics.warning();
      setError(t('flows.errors.category'));
      return;
    }
    const trimmed = description.trim();
    if (trimmed.length < DESCRIPTION_MIN) {
      haptics.warning();
      setError(t('flows.errors.description'));
      return;
    }
    run(
      {
        type: 'maintenance',
        payload: {
          kind: 'maintenance',
          category,
          urgency,
          description: trimmed,
          visitTime,
        },
        urgent: urgency === 'urgent',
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
            label={t('flows.maintenance.confirm')}
            onPress={submit}
            variant="gold"
            size="lg"
            icon="construct-outline"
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
          title={t('flows.maintenance.successTitle')}
          message={t('flows.maintenance.successMessage')}
          demoMode={demoMode}
        />
      ) : (
        <>
          <FlowHeader
            step={0}
            total={1}
            title={t('flows.maintenance.title')}
            subtitle={t('flows.maintenance.subtitle')}
          />

          <View style={styles.section}>
            <AppText variant="subtitle">{t('flows.maintenance.categoryLabel')}</AppText>
            <View style={styles.tilesWrap}>
              {maintenanceCategories.map((item) => (
                <ChoiceTile
                  key={item.id}
                  label={l(item.name)}
                  description={l(item.description)}
                  icon={item.icon}
                  selected={category === item.id}
                  onPress={() => {
                    setCategory(item.id);
                    setError(null);
                  }}
                  style={{ width: tileWidth }}
                />
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <AppText variant="subtitle">{t('flows.maintenance.urgencyLabel')}</AppText>
            <View style={styles.tilesWrap}>
              {maintenanceUrgencyOptions.map((option) => (
                <ChoiceTile
                  key={option.id}
                  label={l(option.name)}
                  icon={option.icon}
                  selected={urgency === option.id}
                  onPress={() => {
                    setUrgency(option.id);
                    setError(null);
                  }}
                  style={{ width: tileWidth }}
                  description={l(option.description)}
                />
              ))}
            </View>
          </View>

          <FormField
            label={t('flows.maintenance.descriptionLabel')}
            value={description}
            onChangeText={(value) => {
              setDescription(value);
              setError(null);
            }}
            placeholder={t('flows.maintenance.descriptionPlaceholder')}
            icon="create-outline"
            multiline
            maxLength={DESCRIPTION_MAX}
            showCounter
          />

          <View style={styles.section}>
            <AppText variant="subtitle">{t('flows.maintenance.timeLabel')}</AppText>
            <View style={styles.tilesWrap}>
              {visitOptions.map((option) => (
                <ChoiceTile
                  key={option.id}
                  label={l(option.name)}
                  icon={option.icon}
                  selected={visitTime === option.id}
                  onPress={() => {
                    setVisitTime(option.id as Exclude<TimePreference, 'turndown'>);
                    setError(null);
                  }}
                  style={{ width: tileWidth }}
                />
              ))}
            </View>
          </View>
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
  tilesWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
});

