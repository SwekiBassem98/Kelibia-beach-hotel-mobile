import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { getImage, hotel, images } from '@/data';
import { useLocalized } from '@/hooks/useLocalized';
import { useT } from '@/i18n';
import { haptics } from '@/lib/haptics';
import { openUrl } from '@/lib/links';
import { colors, radius, spacing } from '@/theme';
import type { ServiceCategory, ServiceItem } from '@/types/content';

import { AppText } from './AppText';
import { Badge } from './Badge';
import { BottomSheet } from './BottomSheet';
import { Button } from './Button';
import { Reveal } from './Reveal';
import { SmartImage } from './SmartImage';
import { useToast } from './Toast';

export interface ServiceDetailSheetProps {
  service: ServiceItem | null;
  onClose: () => void;
}

/** Detail sheet for a guest service with what's included, how-to and contact actions. */
export function ServiceDetailSheet({ service, onClose }: ServiceDetailSheetProps) {
  const t = useT();
  const { l } = useLocalized();
  const toast = useToast();
  // Keep the last service rendered while the sheet slides out after `service` is cleared.
  const [lastService, setLastService] = useState<ServiceItem | null>(service);
  if (service && service !== lastService) {
    setLastService(service);
  }
  const shown = service ?? lastService;

  const handleRequest = () => {
    if (!shown) return;
    const title = l(shown.title);
    onClose();
    toast.show({
      title: t('services.requestedTitle'),
      message: t('services.requestedMessage', { title }),
      tone: 'success',
    });
  };

  const handleOpen = async (url: string) => {
    const ok = await openUrl(url);
    if (!ok) {
      toast.show({ title: t('services.linkError'), tone: 'warning' });
    }
  };

  return (
    <BottomSheet
      visible={Boolean(service)}
      onClose={onClose}
      contentContainerStyle={styles.content}
      footer={
        shown ? (
          <Button
            label={l(shown.cta) || t('services.requestCta')}
            onPress={handleRequest}
            variant="gold"
            size="lg"
            icon="paper-plane-outline"
            fullWidth
            haptic="press"
          />
        ) : null
      }
    >
      {shown ? (
        <>
          <Reveal direction="fade" timing>
            <SmartImage
              source={getImage(shown.image)}
              fallback={images.placeholder}
              style={styles.hero}
              accessibilityLabel={l(shown.title)}
            />
          </Reveal>

          <Reveal delay={70}>
            <View style={styles.badgeRow}>
              <Badge
                label={t(shown.cost === 'free' ? 'services.costFree' : 'services.costPaid')}
                tone={shown.cost === 'free' ? 'teal' : 'gold'}
              />
              <Badge
                label={t(`services.categories.${shown.category}` as `services.categories.${ServiceCategory}`)}
                tone="neutral"
              />
            </View>
          </Reveal>

          <Reveal delay={110}>
            <AppText variant="h1">{l(shown.title)}</AppText>
          </Reveal>
          <Reveal delay={150}>
            <AppText variant="bodyMedium" color={colors.textSecondary}>
              {l(shown.summary)}
            </AppText>
          </Reveal>
          <Reveal delay={190}>
            <AppText variant="body" color={colors.textSecondary}>
              {l(shown.description)}
            </AppText>
          </Reveal>

          <Reveal delay={230}>
            <View style={styles.block}>
              <AppText variant="h3">{t('services.includedTitle')}</AppText>
              <View style={styles.list}>
                {shown.details.map((detail, index) => (
                  <View key={index} style={[styles.listRow, index < shown.details.length - 1 && styles.listDivider]}>
                    <Ionicons name="checkmark-circle" size={19} color={colors.accentStrong} style={styles.listIcon} />
                    <AppText variant="body" color={colors.textSecondary} style={styles.listText}>
                      {l(detail)}
                    </AppText>
                  </View>
                ))}
              </View>
            </View>
          </Reveal>

          <Reveal delay={270}>
            <View style={styles.howTo}>
              <View style={styles.howToIcon}>
                <Ionicons name="sparkles-outline" size={18} color={colors.tealStrong} />
              </View>
              <View style={styles.howToText}>
                <AppText variant="captionMedium" color={colors.tealStrong}>
                  {t('services.howToTitle')}
                </AppText>
                <AppText variant="body" color={colors.textSecondary} style={styles.howToBody}>
                  {l(shown.howTo)}
                </AppText>
              </View>
            </View>
          </Reveal>

          {shown.contact && shown.contact !== 'none' ? (
            <Reveal delay={300}>
              <View style={styles.contactBlock}>
                <AppText variant="subtitle">{t('services.contactTitle')}</AppText>
                <View style={styles.contactRow}>
                  <Button
                    label={t('services.callCta')}
                    onPress={() => {
                      haptics.tap();
                      void handleOpen(`tel:${hotel.phone}`);
                    }}
                    variant="secondary"
                    size="sm"
                    icon="call-outline"
                    style={styles.contactButton}
                  />
                  <Button
                    label={t('services.hero.whatsapp')}
                    onPress={() => {
                      haptics.tap();
                      void handleOpen(hotel.whatsappUrl);
                    }}
                    variant="secondary"
                    size="sm"
                    icon="logo-whatsapp"
                    style={styles.contactButton}
                  />
                </View>
              </View>
            </Reveal>
          ) : null}
        </>
      ) : null}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: spacing['2xl'],
    gap: spacing.md,
  },
  hero: {
    height: 190,
    borderRadius: radius.xl,
    backgroundColor: colors.surfaceMuted,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  block: {
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  list: {
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    paddingVertical: spacing.md,
  },
  listDivider: {
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  listIcon: {
    marginTop: 1,
  },
  listText: {
    flex: 1,
  },
  howTo: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.tealSoft,
    marginTop: spacing.xs,
  },
  howToIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  howToText: {
    flex: 1,
    gap: 4,
  },
  howToBody: {
    marginTop: 2,
  },
  contactBlock: {
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  contactRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  contactButton: {
    flexGrow: 1,
  },
});
