import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
  type LayoutChangeEvent,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { FormField } from '@/components/forms/FormField';
import { ChoiceTile } from '@/components/requests/SelectableCard';
import { DateStrip } from '@/components/requests/DateStrip';
import { Stepper } from '@/components/requests/Stepper';
import { Reveal } from '@/components/Reveal';
import { SmartImage } from '@/components/SmartImage';
import { SuccessLottie } from '@/components/SuccessLottie';
import { boardOptions, images, roomTypeOptions, type BoardId, type RoomTypeId } from '@/data';
import { useLocalized } from '@/hooks/useLocalized';
import { useScreenStatusBar } from '@/hooks/useScreenStatusBar';
import { useT } from '@/i18n';
import { addDaysKey, buildDateRange, formatDateLong, parseDateKey, todayKey } from '@/lib/dates';
import { haptics } from '@/lib/haptics';
import { isValidEmail, isValidName, isValidPassword } from '@/lib/validation';
import { DEMO_EMAIL, DEMO_PASSWORD, useAuthStore } from '@/store/useAuthStore';
import { colors, durations, easings, gradients, motion, radius, shadows, spacing } from '@/theme';

type AuthMode = 'login' | 'register';

interface FieldErrors {
  name?: string;
  email?: string;
  password?: string;
  confirm?: string;
  terms?: string;
  roomType?: string;
  roomNumber?: string;
  checkIn?: string;
  checkOut?: string;
  guests?: string;
}

const SUBMIT_DELAY_MS = 720;
const SUCCESS_HOLD_MS = 1250;
const ROOM_NUMBER_PATTERN = /^\d{1,4}$/;

export default function AuthScreen() {
  const t = useT();
  const { l, language } = useLocalized();
  const router = useRouter();
  const params = useLocalSearchParams<{ mode?: string }>();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const login = useAuthStore((state) => state.login);
  const register = useAuthStore((state) => state.register);
  const continueAsGuest = useAuthStore((state) => state.continueAsGuest);

  useScreenStatusBar('light');

  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  const [mode, setMode] = useState<AuthMode>(params.mode === 'register' ? 'register' : 'login');
  const [registerStep, setRegisterStep] = useState<0 | 1>(0);

  // Account fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [terms, setTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Stay fields (step 2 of registration)
  const [roomType, setRoomType] = useState<RoomTypeId | null>(null);
  const [roomNumber, setRoomNumber] = useState('');
  const [checkIn, setCheckIn] = useState(() => todayKey());
  const [checkOut, setCheckOut] = useState(() => addDaysKey(todayKey(), 3));
  const [guests, setGuests] = useState(2);
  const [board, setBoard] = useState<BoardId>('halfBoard');

  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<{ title: string; name: string } | null>(null);

  const submitTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const navTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (submitTimer.current) clearTimeout(submitTimer.current);
      if (navTimer.current) clearTimeout(navTimer.current);
    },
    [],
  );

  const heroHeight = Math.min(340, Math.max(268, height * 0.34));
  const innerWidth = Math.min(width, 640) - spacing.xl * 2;
  const tileWidth = Math.floor((innerWidth - spacing.sm) / 2);

  const checkInDates = useMemo(() => buildDateRange(21, language), [language]);
  const checkOutDates = useMemo(
    () => buildDateRange(14, language, parseDateKey(addDaysKey(checkIn, 1))),
    [checkIn, language],
  );
  const nights = useMemo(() => {
    const diff = Math.round((parseDateKey(checkOut).getTime() - parseDateKey(checkIn).getTime()) / 86400000);
    return Math.max(0, diff);
  }, [checkIn, checkOut]);

  const scrollToTop = () => {
    scrollRef.current?.scrollTo({ y: 0, animated: !reduceMotion });
  };

  const clearError = (key: keyof FieldErrors) => {
    setErrors((current) => (current[key] ? { ...current, [key]: undefined } : current));
    if (formError) setFormError(null);
  };

  const switchMode = (next: AuthMode) => {
    if (next === mode) return;
    haptics.select();
    setMode(next);
    setRegisterStep(0);
    setErrors({});
    setFormError(null);
    scrollToTop();
  };

  const validateAccountFields = (targetMode: AuthMode): FieldErrors => {
    const next: FieldErrors = {};
    if (targetMode === 'register') {
      if (!name.trim()) next.name = t('auth.errors.nameRequired');
      else if (!isValidName(name)) next.name = t('auth.errors.nameShort');
    }
    if (!email.trim()) next.email = t('auth.errors.emailRequired');
    else if (!isValidEmail(email)) next.email = t('auth.errors.emailInvalid');

    if (!password) next.password = t('auth.errors.passwordRequired');
    else if (targetMode === 'register' && !isValidPassword(password)) next.password = t('auth.errors.passwordShort');

    if (targetMode === 'register') {
      if (!confirm) next.confirm = t('auth.errors.confirmRequired');
      else if (confirm !== password) next.confirm = t('auth.errors.passwordMismatch');
      if (!terms) next.terms = t('auth.errors.termsRequired');
    }
    return next;
  };

  const validateStayFields = (): FieldErrors => {
    const next: FieldErrors = {};
    if (!roomType) next.roomType = t('auth.errors.roomTypeRequired');
    if (!roomNumber.trim()) next.roomNumber = t('auth.errors.roomNumberRequired');
    else if (!ROOM_NUMBER_PATTERN.test(roomNumber.trim())) next.roomNumber = t('auth.errors.roomNumberInvalid');
    if (!checkIn) next.checkIn = t('auth.errors.checkInRequired');
    if (!checkOut) next.checkOut = t('auth.errors.checkOutRequired');
    else if (checkIn && checkOut <= checkIn) next.checkOut = t('auth.errors.checkOutAfterCheckIn');
    if (guests < 1 || guests > 6) next.guests = t('auth.errors.guestsInvalid');
    return next;
  };

  const startAuth = (
    targetMode: AuthMode,
    credentials: {
      email: string;
      password: string;
      name?: string;
      stay?: {
        roomType: RoomTypeId;
        roomNumber: string;
        checkIn: string;
        checkOut: string;
        guests: number;
        board: BoardId;
      };
    },
  ) => {
    if (submitting) return;
    setSubmitting(true);
    submitTimer.current = setTimeout(() => {
      submitTimer.current = null;
      const result =
        targetMode === 'login'
          ? login(credentials.email, credentials.password)
          : register({
              name: credentials.name ?? '',
              email: credentials.email,
              password: credentials.password,
              roomType: credentials.stay?.roomType ?? 'classique',
              roomNumber: credentials.stay?.roomNumber ?? '',
              checkIn: credentials.stay?.checkIn ?? todayKey(),
              checkOut: credentials.stay?.checkOut ?? addDaysKey(todayKey(), 3),
              guests: credentials.stay?.guests ?? 2,
              board: credentials.stay?.board ?? 'halfBoard',
            });
      setSubmitting(false);
      if (!result.ok) {
        haptics.warning();
        setFormError(t(result.error === 'emailTaken' ? 'auth.errors.emailTaken' : 'auth.errors.invalidCredentials'));
        return;
      }
      haptics.success();
      const firstName = result.user.name.trim().split(/\s+/)[0] || result.user.name;
      setSuccess({
        name: firstName,
        title: t(targetMode === 'login' ? 'auth.successSignIn' : 'auth.successRegister', { name: firstName }),
      });
      navTimer.current = setTimeout(() => {
        navTimer.current = null;
        router.replace('/home');
      }, SUCCESS_HOLD_MS);
    }, SUBMIT_DELAY_MS);
  };

  const handleLoginSubmit = () => {
    if (submitting) return;
    const nextErrors = validateAccountFields('login');
    setErrors(nextErrors);
    setFormError(null);
    if (Object.keys(nextErrors).length > 0) {
      haptics.warning();
      return;
    }
    startAuth('login', { email, password });
  };

  const handleAccountNext = () => {
    const nextErrors = validateAccountFields('register');
    setErrors(nextErrors);
    setFormError(null);
    if (Object.keys(nextErrors).length > 0) {
      haptics.warning();
      scrollToTop();
      return;
    }
    haptics.tap();
    setRegisterStep(1);
    scrollToTop();
  };

  const handleRegisterSubmit = () => {
    if (submitting) return;
    const nextErrors = validateStayFields();
    setErrors(nextErrors);
    setFormError(null);
    if (Object.keys(nextErrors).length > 0 || !roomType) {
      haptics.warning();
      scrollToTop();
      return;
    }
    setErrors({});
    startAuth('register', {
      email,
      password,
      name,
      stay: {
        roomType,
        roomNumber: roomNumber.trim(),
        checkIn,
        checkOut,
        guests,
        board,
      },
    });
  };

  const handleDemoLogin = () => {
    if (submitting) return;
    setMode('login');
    setRegisterStep(0);
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASSWORD);
    setErrors({});
    setFormError(null);
    haptics.tap();
    startAuth('login', { email: DEMO_EMAIL, password: DEMO_PASSWORD });
  };

  const handleGuest = () => {
    haptics.press();
    continueAsGuest();
    router.replace('/home');
  };

  const handleBack = () => {
    haptics.tap();
    if (router.canGoBack()) router.back();
    else router.replace('/onboarding');
  };

  const isLogin = mode === 'login';
  const isAccountStep = isLogin || registerStep === 0;

  const handleCheckInSelect = (key: string) => {
    setCheckIn(key);
    clearError('checkIn');
    clearError('checkOut');
    if (checkOut <= key) {
      setCheckOut(addDaysKey(key, 1));
    }
  };

  return (
    <View style={styles.root}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          ref={scrollRef}
          style={styles.flex}
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          bounces={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={[styles.hero, { height: heroHeight }]}>
            <SmartImage
              source={images.beachHero}
              fallback={images.placeholder}
              style={[StyleSheet.absoluteFill, styles.heroImage]}
              tone="dark"
              accessibilityLabel={t('common.hotelName')}
            />
            <LinearGradient colors={gradients.authHero} locations={[0, 0.45, 1]} style={StyleSheet.absoluteFill} />

            <View style={[styles.heroTop, { paddingTop: insets.top + spacing.sm }]}>
              <Pressable
                onPress={handleBack}
                accessibilityRole="button"
                accessibilityLabel={t('auth.back')}
                hitSlop={8}
                style={({ pressed }) => [styles.glassCircle, pressed && styles.pressed]}
              >
                <Ionicons name="arrow-back" size={19} color={colors.textOnDark} />
              </Pressable>
              <SmartImage
                source={images.logoWhite}
                fallback={images.logoFallback}
                style={styles.logo}
                resizeMode="contain"
                placeholder={false}
              />
              <View style={styles.glassSpacer} />
            </View>

            <View style={styles.heroCopy}>
              <Reveal direction="up">
                <AppText variant="overline" color={colors.gold300}>
                  {t(isLogin ? 'auth.welcomeBackEyebrow' : 'auth.registerEyebrow')}
                </AppText>
              </Reveal>
              <Reveal key={`${mode}-title`} delay={60} direction="up">
                <AppText variant="h1" color={colors.textOnDark} style={styles.heroTitle}>
                  {t(isLogin ? 'auth.welcomeBackTitle' : 'auth.registerTitle')}
                </AppText>
              </Reveal>
              <Reveal key={`${mode}-${registerStep}-sub`} delay={120} direction="up">
                <AppText variant="body" color={colors.textOnDarkMuted}>
                  {t(
                    isLogin
                      ? 'auth.welcomeBackSubtitle'
                      : registerStep === 0
                        ? 'auth.stepAccountSubtitle'
                        : 'auth.stepStaySubtitle',
                  )}
                </AppText>
              </Reveal>
            </View>
          </View>

          <View style={[styles.panel, { paddingBottom: Math.max(insets.bottom, spacing.lg) + spacing['3xl'] }]}>
            <AuthTabs mode={mode} onChange={switchMode} />

            {!isAccountStep ? (
              <View style={styles.stepBlock}>
                <View style={styles.stepTop}>
                  <AppText variant="captionMedium" color={colors.accentStrong}>
                    {t('auth.stepOf', { current: 2, total: 2 })}
                  </AppText>
                  <AppText variant="subtitle">{t('auth.stepStay')}</AppText>
                </View>
                <View style={styles.stepBars}>
                  <View style={[styles.stepBar, styles.stepBarDone]} />
                  <View style={[styles.stepBar, styles.stepBarCurrent]} />
                </View>
              </View>
            ) : !isLogin ? (
              <View style={styles.stepBlock}>
                <View style={styles.stepTop}>
                  <AppText variant="captionMedium" color={colors.accentStrong}>
                    {t('auth.stepOf', { current: 1, total: 2 })}
                  </AppText>
                  <AppText variant="subtitle">{t('auth.stepAccount')}</AppText>
                </View>
                <View style={styles.stepBars}>
                  <View style={[styles.stepBar, styles.stepBarCurrent]} />
                  <View style={styles.stepBar} />
                </View>
              </View>
            ) : null}

            {isAccountStep ? (
              <View style={styles.form}>
                {!isLogin ? (
                  <FormField
                    label={t('auth.nameLabel')}
                    value={name}
                    onChangeText={(value) => {
                      setName(value);
                      clearError('name');
                    }}
                    placeholder={t('auth.namePlaceholder')}
                    icon="person-outline"
                    autoCapitalize="words"
                    autoComplete="name"
                    textContentType="name"
                    returnKeyType="next"
                    error={errors.name}
                  />
                ) : null}

                <FormField
                  label={t('auth.emailLabel')}
                  value={email}
                  onChangeText={(value) => {
                    setEmail(value);
                    clearError('email');
                  }}
                  placeholder={t('auth.emailPlaceholder')}
                  icon="mail-outline"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                  textContentType="emailAddress"
                  returnKeyType="next"
                  error={errors.email}
                />

                <FormField
                  label={t('auth.passwordLabel')}
                  value={password}
                  onChangeText={(value) => {
                    setPassword(value);
                    clearError('password');
                  }}
                  placeholder={t('auth.passwordPlaceholder')}
                  icon="lock-closed-outline"
                  secureTextEntry={!showPassword}
                  onToggleSecure={() => setShowPassword((value) => !value)}
                  toggleSecureLabel={t(showPassword ? 'auth.hidePassword' : 'auth.showPassword')}
                  autoCapitalize="none"
                  autoComplete={isLogin ? 'current-password' : 'new-password'}
                  textContentType={isLogin ? 'password' : 'newPassword'}
                  returnKeyType={isLogin ? 'done' : 'next'}
                  onSubmitEditing={isLogin ? handleLoginSubmit : undefined}
                  error={errors.password}
                />

                {!isLogin ? (
                  <>
                    <FormField
                      label={t('auth.confirmLabel')}
                      value={confirm}
                      onChangeText={(value) => {
                        setConfirm(value);
                        clearError('confirm');
                      }}
                      placeholder={t('auth.confirmPlaceholder')}
                      icon="shield-checkmark-outline"
                      secureTextEntry={!showPassword}
                      onToggleSecure={() => setShowPassword((value) => !value)}
                      toggleSecureLabel={t(showPassword ? 'auth.hidePassword' : 'auth.showPassword')}
                      autoCapitalize="none"
                      autoComplete="new-password"
                      textContentType="newPassword"
                      returnKeyType="done"
                      error={errors.confirm}
                    />
                    <View>
                      <Pressable
                        onPress={() => {
                          haptics.select();
                          setTerms((value) => !value);
                          clearError('terms');
                        }}
                        accessibilityRole="checkbox"
                        accessibilityState={{ checked: terms }}
                        accessibilityLabel={t('auth.terms')}
                        style={styles.termsRow}
                      >
                        <View style={[styles.checkbox, terms && styles.checkboxChecked]}>
                          {terms ? <Ionicons name="checkmark" size={15} color={colors.gold300} /> : null}
                        </View>
                        <AppText variant="caption" color={colors.textSecondary} style={styles.termsText}>
                          {t('auth.terms')}
                        </AppText>
                      </Pressable>
                      {errors.terms ? (
                        <View style={styles.inlineErrorRow}>
                          <Ionicons name="alert-circle-outline" size={14} color={colors.danger} />
                          <AppText variant="caption" color={colors.danger} style={styles.inlineErrorText}>
                            {errors.terms}
                          </AppText>
                        </View>
                      ) : null}
                    </View>
                  </>
                ) : null}

                {formError ? (
                  <Reveal timing direction="fade" offset={6}>
                    <View style={styles.formError} accessibilityRole="alert" accessibilityLiveRegion="polite">
                      <Ionicons name="alert-circle" size={17} color={colors.danger} style={styles.formErrorIcon} />
                      <AppText variant="captionMedium" color={colors.danger} style={styles.formErrorText}>
                        {formError}
                      </AppText>
                    </View>
                  </Reveal>
                ) : null}

                {isLogin ? (
                  <>
                    <Button
                      label={t('auth.submitSignIn')}
                      onPress={handleLoginSubmit}
                      variant="gold"
                      size="lg"
                      icon="log-in-outline"
                      fullWidth
                      loading={submitting}
                      haptic="press"
                      style={styles.submit}
                    />

                    <View style={styles.dividerRow}>
                      <View style={styles.dividerLine} />
                      <AppText variant="caption" color={colors.textMuted}>
                        {t('auth.or')}
                      </AppText>
                      <View style={styles.dividerLine} />
                    </View>

                    <Reveal delay={80} direction="up" offset={12}>
                      <View style={styles.demoCard}>
                        <View style={styles.demoHead}>
                          <View style={styles.demoIcon}>
                            <Ionicons name="sparkles-outline" size={17} color={colors.gold700} />
                          </View>
                          <AppText variant="subtitle">{t('auth.demoTitle')}</AppText>
                        </View>
                        <AppText variant="caption" color={colors.textSecondary}>
                          {t('auth.demoHint')}
                        </AppText>
                        <Button
                          label={t('auth.demoButton')}
                          onPress={handleDemoLogin}
                          variant="secondary"
                          size="sm"
                          icon="flash-outline"
                          fullWidth
                          loading={submitting && email === DEMO_EMAIL}
                        />
                      </View>
                    </Reveal>
                  </>
                ) : (
                  <Button
                    label={t('flows.continue')}
                    onPress={handleAccountNext}
                    variant="gold"
                    size="lg"
                    icon="arrow-forward"
                    fullWidth
                    haptic="press"
                    style={styles.submit}
                  />
                )}
              </View>
            ) : (
              <View style={styles.form}>
                <View style={styles.section}>
                  <AppText variant="subtitle">{t('auth.roomTypeLabel')}</AppText>
                  <View style={styles.tilesWrap}>
                    {roomTypeOptions.map((option) => (
                      <ChoiceTile
                        key={option.id}
                        label={l(option.name)}
                        description={l(option.view)}
                        icon={option.icon}
                        selected={roomType === option.id}
                        onPress={() => {
                          setRoomType(option.id);
                          clearError('roomType');
                        }}
                        style={{ width: tileWidth }}
                      />
                    ))}
                  </View>
                  <FieldError message={errors.roomType} />
                </View>

                <FormField
                  label={t('auth.roomNumberLabel')}
                  value={roomNumber}
                  onChangeText={(value) => {
                    setRoomNumber(value.replace(/[^0-9]/g, '').slice(0, 4));
                    clearError('roomNumber');
                  }}
                  placeholder={t('auth.roomNumberPlaceholder')}
                  icon="key-outline"
                  keyboardType="number-pad"
                  maxLength={4}
                  error={errors.roomNumber}
                />

                <View style={styles.section}>
                  <AppText variant="subtitle">{t('auth.checkInLabel')}</AppText>
                  <DateStrip dates={checkInDates} selected={checkIn} onSelect={handleCheckInSelect} />
                  <FieldError message={errors.checkIn} />
                </View>

                <View style={styles.section}>
                  <AppText variant="subtitle">{t('auth.checkOutLabel')}</AppText>
                  <DateStrip
                    dates={checkOutDates}
                    selected={checkOut}
                    onSelect={(key) => {
                      setCheckOut(key);
                      clearError('checkOut');
                    }}
                  />
                  <FieldError message={errors.checkOut} />
                  <View style={styles.staySummary}>
                    <Ionicons name="calendar-outline" size={17} color={colors.accentStrong} />
                    <AppText variant="captionMedium" color={colors.textSecondary} style={styles.staySummaryText}>
                      {formatDateLong(checkIn, language)} → {formatDateLong(checkOut, language)}
                    </AppText>
                    <AppText variant="label" color={colors.accentStrong}>
                      {t('auth.nights', { count: nights })}
                    </AppText>
                  </View>
                </View>

                <View style={styles.guestsCard}>
                  <View style={styles.guestsText}>
                    <AppText variant="subtitle">{t('auth.guestsLabel')}</AppText>
                  </View>
                  <Stepper
                    value={guests}
                    min={1}
                    max={6}
                    onChange={(value) => {
                      setGuests(value);
                      clearError('guests');
                    }}
                    label={t('auth.guestsLabel')}
                  />
                </View>
                <FieldError message={errors.guests} />

                <View style={styles.section}>
                  <AppText variant="subtitle">{t('auth.boardLabel')}</AppText>
                  <View style={styles.tilesWrap}>
                    {boardOptions.map((option) => (
                      <ChoiceTile
                        key={option.id}
                        label={l(option.name)}
                        icon={option.icon}
                        selected={board === option.id}
                        onPress={() => setBoard(option.id)}
                        style={{ width: tileWidth }}
                      />
                    ))}
                  </View>
                </View>

                {formError ? (
                  <View style={styles.formError} accessibilityRole="alert" accessibilityLiveRegion="polite">
                    <Ionicons name="alert-circle" size={17} color={colors.danger} style={styles.formErrorIcon} />
                    <AppText variant="captionMedium" color={colors.danger} style={styles.formErrorText}>
                      {formError}
                    </AppText>
                  </View>
                ) : null}

                <Button
                  label={t('auth.submitRegister')}
                  onPress={handleRegisterSubmit}
                  variant="gold"
                  size="lg"
                  icon="person-add-outline"
                  fullWidth
                  loading={submitting}
                  haptic="press"
                  style={styles.submit}
                />
                <Button
                  label={t('flows.back')}
                  onPress={() => {
                    setErrors({});
                    setFormError(null);
                    setRegisterStep(0);
                    scrollToTop();
                  }}
                  variant="secondary"
                  size="md"
                  icon="arrow-back-outline"
                  fullWidth
                />
              </View>
            )}

            {isAccountStep ? (
              <Pressable
                onPress={handleGuest}
                accessibilityRole="button"
                accessibilityLabel={t('auth.guestLink')}
                hitSlop={8}
                style={({ pressed }) => [styles.guestLink, pressed && styles.pressed]}
              >
                <AppText variant="label" color={colors.accentStrong}>
                  {t('auth.guestLink')}
                </AppText>
                <Ionicons name="arrow-forward" size={15} color={colors.accentStrong} />
              </Pressable>
            ) : null}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {success ? <AuthSuccessOverlay title={success.title} name={success.name} /> : null}
    </View>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <View style={styles.inlineErrorRow}>
      <Ionicons name="alert-circle-outline" size={14} color={colors.danger} />
      <AppText variant="caption" color={colors.danger} style={styles.inlineErrorText}>
        {message}
      </AppText>
    </View>
  );
}

function AuthTabs({ mode, onChange }: { mode: AuthMode; onChange: (mode: AuthMode) => void }) {
  const t = useT();
  const reduceMotion = useReducedMotion();
  const [containerWidth, setContainerWidth] = useState(0);
  const shift = useSharedValue(mode === 'register' ? 1 : 0);
  const itemWidth = containerWidth > 0 ? (containerWidth - 8) / 2 : 0;

  useEffect(() => {
    shift.value = reduceMotion
      ? mode === 'register'
        ? 1
        : 0
      : withSpring(mode === 'register' ? 1 : 0, motion.springs.snappy);
  }, [mode, reduceMotion, shift]);

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shift.value * itemWidth }],
  }));

  const onLayout = (event: LayoutChangeEvent) => {
    const next = event.nativeEvent.layout.width;
    if (next > 0 && Math.abs(next - containerWidth) > 1) setContainerWidth(next);
  };

  return (
    <View style={styles.tabs} onLayout={onLayout} accessibilityRole="tablist">
      <Animated.View pointerEvents="none" style={[styles.tabIndicator, { width: itemWidth }, indicatorStyle]} />
      {(['login', 'register'] as AuthMode[]).map((item) => {
        const selected = mode === item;
        return (
          <Pressable
            key={item}
            onPress={() => onChange(item)}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            style={styles.tabButton}
          >
            <AppText variant="label" color={selected ? colors.textOnDark : colors.textSecondary} numberOfLines={1}>
              {t(item === 'login' ? 'auth.tabSignIn' : 'auth.tabRegister')}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

function AuthSuccessOverlay({ title, name }: { title: string; name: string }) {
  const t = useT();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const scale = useSharedValue(reduceMotion ? 1 : 0.7);
  const opacity = useSharedValue(reduceMotion ? 1 : 0);

  useEffect(() => {
    opacity.value = reduceMotion ? 1 : withTiming(1, { duration: durations.base, easing: easings.out });
    scale.value = reduceMotion ? 1 : withSpring(1, motion.springs.gentle);
  }, [opacity, reduceMotion, scale]);

  const cardStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  return (
    <View
      style={[StyleSheet.absoluteFill, styles.successRoot, { paddingTop: insets.top, paddingBottom: insets.bottom }]}
      accessibilityViewIsModal
    >
      <LinearGradient colors={gradients.navyDeep} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <Animated.View style={[styles.successCard, cardStyle]}>
        <View style={[styles.successMedallion, shadows.floating]}>
          <SuccessLottie size={96} />
        </View>
        <AppText variant="overline" color={colors.gold300} align="center">
          {t('common.appName')}
        </AppText>
        <AppText variant="h1" color={colors.textOnDark} align="center" style={styles.successTitle}>
          {title}
        </AppText>
        <AppText variant="body" color={colors.textOnDarkMuted} align="center">
          {t('home.eyebrow')}
        </AppText>
        <AppText variant="caption" color={colors.gold200} align="center" style={styles.successName}>
          {name}
        </AppText>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
    backgroundColor: colors.navy950,
  },
  hero: {
    width: '100%',
    backgroundColor: colors.navy950,
  },
  heroImage: {
    borderRadius: 0,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
  },
  glassCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.glassDark,
    borderWidth: 1,
    borderColor: colors.glassBorderDark,
  },
  glassSpacer: {
    width: 42,
    height: 42,
  },
  logo: {
    width: 108,
    height: 44,
    backgroundColor: colors.transparent,
    borderRadius: 0,
  },
  pressed: {
    opacity: 0.7,
  },
  heroCopy: {
    position: 'absolute',
    left: spacing.xl,
    right: spacing.xl,
    bottom: spacing['4xl'],
    gap: spacing.xs + 2,
  },
  heroTitle: {
    fontSize: 30,
    lineHeight: 35,
  },
  panel: {
    flexGrow: 1,
    marginTop: -spacing['2xl'],
    borderTopLeftRadius: radius['3xl'],
    borderTopRightRadius: radius['3xl'],
    backgroundColor: colors.background,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    gap: spacing.lg,
  },
  tabs: {
    flexDirection: 'row',
    height: 52,
    padding: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tabIndicator: {
    position: 'absolute',
    left: 4,
    top: 4,
    bottom: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
    paddingHorizontal: 6,
  },
  stepBlock: {
    gap: spacing.xs + 2,
  },
  stepTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  stepBars: {
    flexDirection: 'row',
    gap: 6,
  },
  stepBar: {
    flex: 1,
    height: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
  },
  stepBarDone: {
    backgroundColor: colors.primary,
  },
  stepBarCurrent: {
    backgroundColor: colors.accent,
  },
  form: {
    gap: spacing.md,
  },
  section: {
    gap: spacing.sm,
  },
  tilesWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    paddingVertical: 2,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  checkboxChecked: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  termsText: {
    flex: 1,
  },
  inlineErrorRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 5,
    paddingLeft: 2,
  },
  inlineErrorText: {
    flex: 1,
  },
  formError: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.dangerSoft,
  },
  formErrorIcon: {
    marginTop: 1,
  },
  formErrorText: {
    flex: 1,
  },
  submit: {
    marginTop: spacing.xs,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginVertical: spacing.xs,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.divider,
  },
  demoCard: {
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  demoHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  demoIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentSoft,
  },
  staySummary: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  staySummaryText: {
    flex: 1,
    minWidth: 140,
  },
  guestsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  guestsText: {
    flex: 1,
  },
  guestLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: spacing.md,
  },
  successRoot: {
    zIndex: 5000,
    elevation: 120,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.navy950,
  },
  successCard: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing['2xl'],
  },
  successMedallion: {
    width: 126,
    height: 126,
    borderRadius: 63,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    borderWidth: 2,
    borderColor: colors.gold500,
    marginBottom: spacing.lg,
  },
  successTitle: {
    marginTop: 2,
  },
  successName: {
    marginTop: spacing.xs,
    letterSpacing: 1.4,
  },
});
