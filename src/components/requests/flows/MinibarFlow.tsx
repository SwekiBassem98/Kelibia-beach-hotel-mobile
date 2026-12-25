import { Ionicons } from '@expo/vector-icons';
import { usePathname, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AnimatedList } from '@/components/AnimatedList';
import { AppText } from '@/components/AppText';
import { BottomSheet } from '@/components/BottomSheet';
import { Button } from '@/components/Button';
import { FormField } from '@/components/forms/FormField';
import { FlowCartBar } from '@/components/requests/FlowCartBar';
import { FlowError } from '@/components/requests/FlowError';
import { FlowHeader } from '@/components/requests/FlowHeader';
import { FlowSuccess, FlowSuccessActions } from '@/components/requests/FlowSuccess';
import { Stepper } from '@/components/requests/Stepper';
import type { FlowProps } from '@/components/requests/flowTypes';
import { minibarProducts } from '@/data';
import { useLocalized } from '@/hooks/useLocalized';
import { useRequestSubmit } from '@/hooks/useRequestSubmit';
import { useT } from '@/i18n';
import { haptics } from '@/lib/haptics';
import { lineTotal } from '@/lib/requestPresentation';
import { cleanNote } from '@/lib/validation';
import { useRequestStore } from '@/store/useRequestStore';
import { colors, radius, spacing } from '@/theme';
import type { RequestQuantity, RequestRecord } from '@/types/requests';

const NOTE_MAX = 200;
const MAX_PER_PRODUCT = 5;

export function MinibarFlow({ visible, onClose }: FlowProps) {
  const t = useT();
  const { l } = useLocalized();
  const router = useRouter();
  const pathname = usePathname();
  const demoMode = useRequestStore((state) => state.demoMode);
  const { submitting, run } = useRequestSubmit();

  const [record, setRecord] = useState<RequestRecord | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [note, setNote] = useState('');

  const items = useMemo<RequestQuantity[]>(
    () =>
      minibarProducts
        .map((product) => ({ id: product.id, quantity: cart[product.id] ?? 0 }))
        .filter((entry) => entry.quantity > 0),
    [cart],
  );
  const count = useMemo(() => items.reduce((sum, entry) => sum + entry.quantity, 0), [items]);
  const total = useMemo(() => lineTotal(items, minibarProducts), [items]);

  const submit = () => {
    setError(null);
    if (items.length === 0) {
      haptics.warning();
      setError(t('flows.errors.selectItem'));
      return;
    }
    run(
      {
        type: 'minibar',
        payload: { kind: 'minibar', items, note: cleanNote(note, NOTE_MAX) },
        totalTnd: total,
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
          <FlowCartBar count={count} totalTnd={total} label={t('flows.minibar.cartLabel')} emptyLabel={t('flows.minibar.emptyCart')} />
          <FlowError message={error} />
          <Button
            label={t('flows.minibar.confirm')}
            onPress={submit}
            variant="gold"
            size="lg"
            icon="wine-outline"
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
          title={t('flows.minibar.successTitle')}
          message={t('flows.minibar.successMessage')}
          demoMode={demoMode}
        />
      ) : (
        <>
          <FlowHeader
            step={0}
            total={1}
            title={t('flows.minibar.title')}
            subtitle={t('flows.minibar.subtitle')}
          />

          <View style={styles.section}>
            <AppText variant="subtitle">{t('flows.minibar.productLabel')}</AppText>
            <AnimatedList
              data={minibarProducts}
              keyExtractor={(item) => item.id}
              initialDelay={40}
              stagger={40}
              style={styles.list}
              renderItem={(item) => {
                const quantity = cart[item.id] ?? 0;
                return (
                  <View style={[styles.productCard, quantity > 0 && styles.productCardActive]}>
                    <View style={[styles.productIcon, quantity > 0 && styles.productIconActive]}>
                      <Ionicons name={item.icon} size={19} color={quantity > 0 ? colors.gold300 : colors.accentStrong} />
                    </View>
                    <View style={styles.productText}>
                      <AppText variant="label" style={styles.productTitle}>
                        {l(item.name)}
                      </AppText>
                      <AppText variant="caption" color={colors.textSecondary} numberOfLines={1}>
                        {l(item.description)}
                      </AppText>
                      <AppText variant="captionMedium" color={colors.accentStrong}>
                        {t('flows.tnd', { amount: item.priceTnd })}
                      </AppText>
                    </View>
                    <Stepper
                      value={quantity}
                      min={0}
                      max={MAX_PER_PRODUCT}
                      size="sm"
                      label={l(item.name)}
                      onChange={(value) => {
                        setCart((current) => ({ ...current, [item.id]: value }));
                        setError(null);
                      }}
                    />
                  </View>
                );
              }}
            />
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
  productCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  productCardActive: {
    borderColor: colors.accent,
    backgroundColor: colors.surfaceElevated,
  },
  productIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentSoft,
  },
  productIconActive: {
    backgroundColor: colors.primary,
  },
  productText: {
    flex: 1,
    gap: 1,
  },
  productTitle: {
    fontSize: 14,
    lineHeight: 19,
  },
});
