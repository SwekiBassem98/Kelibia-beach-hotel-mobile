import { Ionicons } from '@expo/vector-icons';
import { usePathname, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { AnimatedList } from '@/components/AnimatedList';
import { AppText } from '@/components/AppText';
import { BottomSheet } from '@/components/BottomSheet';
import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { FormField } from '@/components/forms/FormField';
import { FlowCartBar } from '@/components/requests/FlowCartBar';
import { FlowError } from '@/components/requests/FlowError';
import { FlowHeader } from '@/components/requests/FlowHeader';
import { FlowSuccess, FlowSuccessActions } from '@/components/requests/FlowSuccess';
import { FlowSummary } from '@/components/requests/FlowSummary';
import { SelectableCard } from '@/components/requests/SelectableCard';
import { Stepper } from '@/components/requests/Stepper';
import type { FlowProps } from '@/components/requests/flowTypes';
import { deliveryOptions, menuCategories, roomServiceMenu, type MenuCategoryId } from '@/data';
import { useLocalized } from '@/hooks/useLocalized';
import { useRequestSubmit } from '@/hooks/useRequestSubmit';
import { useT } from '@/i18n';
import { haptics } from '@/lib/haptics';
import { lineTotal } from '@/lib/requestPresentation';
import { cleanNote } from '@/lib/validation';
import { useRequestStore } from '@/store/useRequestStore';
import { colors, radius, spacing } from '@/theme';
import type { DeliveryPreference, RequestQuantity, RequestRecord } from '@/types/requests';

const NOTE_MAX = 200;
const MAX_PER_DISH = 6;
const TOTAL_STEPS = 2;

export function RoomServiceFlow({ visible, onClose }: FlowProps) {
  const t = useT();
  const { l } = useLocalized();
  const router = useRouter();
  const pathname = usePathname();
  const demoMode = useRequestStore((state) => state.demoMode);
  const { submitting, run } = useRequestSubmit();

  const [step, setStep] = useState(0);
  const [record, setRecord] = useState<RequestRecord | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [category, setCategory] = useState<MenuCategoryId>('starters');
  const [cart, setCart] = useState<Record<string, number>>({});
  const [delivery, setDelivery] = useState<DeliveryPreference>('asap');
  const [note, setNote] = useState('');

  const visibleItems = useMemo(
    () => roomServiceMenu.filter((item) => item.category === category),
    [category],
  );
  const cartItems = useMemo<RequestQuantity[]>(
    () =>
      roomServiceMenu
        .map((item) => ({ id: item.id, quantity: cart[item.id] ?? 0 }))
        .filter((entry) => entry.quantity > 0),
    [cart],
  );
  const count = useMemo(() => cartItems.reduce((sum, entry) => sum + entry.quantity, 0), [cartItems]);
  const total = useMemo(() => lineTotal(cartItems, roomServiceMenu), [cartItems]);

  const fail = (message: string) => {
    haptics.warning();
    setError(message);
  };

  const goToDelivery = () => {
    setError(null);
    if (cartItems.length === 0) return fail(t('flows.errors.selectItem'));
    setStep(1);
    return undefined;
  };

  const submit = () => {
    setError(null);
    if (cartItems.length === 0) return fail(t('flows.errors.selectItem'));
    run(
      {
        type: 'roomService',
        payload: { kind: 'roomService', items: cartItems, delivery, note: cleanNote(note, NOTE_MAX) },
        totalTnd: total,
      },
      setRecord,
    );
    return undefined;
  };

  const summaryRows = cartItems.map((entry) => {
    const product = roomServiceMenu.find((item) => item.id === entry.id);
    return {
      label: product
        ? t('requests.itemLine', { quantity: entry.quantity, name: l(product.name) })
        : entry.id,
      value: t('flows.tnd', { amount: (product?.priceTnd ?? 0) * entry.quantity }),
    };
  });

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
          <FlowCartBar
            count={count}
            totalTnd={total}
            label={t('flows.roomService.cartLabel')}
            emptyLabel={t('flows.roomService.emptyCart')}
          />
          <FlowError message={error} />
          <Button
            label={step === 0 ? t('flows.continue') : t('flows.roomService.confirm')}
            onPress={step === 0 ? goToDelivery : submit}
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
          title={t('flows.roomService.successTitle')}
          message={t('flows.roomService.successMessage')}
          demoMode={demoMode}
        />
      ) : (
        <>
          <FlowHeader
            step={step}
            total={TOTAL_STEPS}
            title={t('flows.roomService.title')}
            subtitle={step === 0 ? t('flows.roomService.subtitle') : t('flows.roomService.stepDelivery')}
            onBack={step > 0 ? () => { setError(null); setStep(0); } : undefined}
          />

          {step === 0 ? (
            <>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.categories}
              >
                {menuCategories.map((item) => (
                  <Chip
                    key={item}
                    label={t(`flows.roomService.categories.${item}`)}
                    selected={category === item}
                    onPress={() => setCategory(item)}
                  />
                ))}
              </ScrollView>

              <AnimatedList
                key={category}
                data={visibleItems}
                keyExtractor={(item) => item.id}
                initialDelay={30}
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
                        <AppText variant="caption" color={colors.textSecondary} numberOfLines={2}>
                          {l(item.description)}
                        </AppText>
                        <AppText variant="captionMedium" color={colors.accentStrong}>
                          {t('flows.tnd', { amount: item.priceTnd })}
                        </AppText>
                      </View>
                      <Stepper
                        value={quantity}
                        min={0}
                        max={MAX_PER_DISH}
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
            </>
          ) : (
            <View style={styles.sections}>
              <FlowSummary
                title={t('flows.roomService.stepMenu')}
                rows={summaryRows}
                total={{ label: t('requests.total'), value: t('flows.tnd', { amount: total }) }}
              />

              <View style={styles.section}>
                <AppText variant="subtitle">{t('flows.roomService.deliveryLabel')}</AppText>
                <View style={styles.list}>
                  {deliveryOptions.map((option) => (
                    <SelectableCard
                      key={option.id}
                      title={l(option.name)}
                      description={l(option.description)}
                      icon={option.icon}
                      selected={delivery === option.id}
                      onPress={() => setDelivery(option.id)}
                    />
                  ))}
                </View>
              </View>

              <FormField
                label={`${t('flows.roomService.noteLabel')} · ${t('flows.optional')}`}
                value={note}
                onChangeText={setNote}
                placeholder={t('flows.roomService.notePlaceholder')}
                icon="chatbubble-ellipses-outline"
                multiline
                maxLength={NOTE_MAX}
                showCounter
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
  categories: {
    gap: spacing.sm,
    paddingVertical: spacing.xs,
    paddingRight: spacing.xs,
  },
  list: {
    gap: spacing.sm,
  },
  sections: {
    gap: spacing.xl,
    marginTop: spacing.xs,
  },
  section: {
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
