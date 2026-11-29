import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, ActivityIndicator, Animated, BackHandler, Easing, Image, Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { useColorScheme } from 'react-native';
import { SettingsSwitch } from '../components/SettingsSwitch';
import { Glass } from '../components/Glass';
import { useColors, type Palette } from '../theme';

type Props = {
  alertsEnabled: boolean;
  alertsBlocked: boolean;
  onFinish: (alertsEnabled: boolean) => Promise<void>;
  /** Replay closes over the existing app instead of replacing its WebView. */
  onClose?: () => void;
};

const COPY = [
  { eyebrow: 'A LITTLE LESS INSTAGRAM', title: 'Keep the people.\nLose the scroll.', body: 'A quieter way to stay close. Your Instagram messages, with the distractions out of the way.' },
  { eyebrow: 'ROOM FOR REAL CONNECTION', title: 'Straight to\nyour people.', body: 'Open your chats. Catch up with a friend. Enjoy the one reel they sent, without falling into the next.' },
  { eyebrow: 'MADE FOR YOUR PEACE OF MIND', title: 'Your inbox.\nYour space.', body: 'Sign in through Instagram’s own page. Your session stays in this app’s WebView; Directly never reads your password or messages.' },
] as const;
const DEMO = [
  { name: 'Alex', initials: 'A', message: 'Coffee this weekend?', time: 'Now' },
  { name: 'Weekend plans', initials: 'W', message: 'Let’s make a plan.', time: 'Today' },
  { name: 'Sam', initials: 'S', message: 'A little hello, just for you.', time: 'Today' },
];
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export function OnboardingScreen({ alertsEnabled, alertsBlocked, onFinish, onClose }: Props) {
  const colors = useColors();
  const styles = makeStyles(colors);
  const light = useColorScheme() === 'light';
  const insets = useSafeAreaInsets();
  const { width, fontScale } = useWindowDimensions();
  const [step, setStep] = useState(0);
  const [alerts, setAlerts] = useState(alertsEnabled);
  const [demo, setDemo] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reduceMotion, setReduceMotion] = useState(true);
  const entrance = useRef(new Animated.Value(1)).current;
  const hold = useRef(new Animated.Value(0)).current;
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const finishing = useRef(false);

  useEffect(() => {
    let alive = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((value) => { if (alive) setReduceMotion(value); }).catch(() => undefined);
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => { alive = false; subscription.remove(); };
  }, []);

  const playIntro = useCallback(() => {
    entrance.stopAnimation();
    entrance.setValue(reduceMotion ? 1 : 0);
    const animation = Animated.timing(entrance, { toValue: 1, duration: 2200, easing: Easing.out(Easing.cubic), useNativeDriver: true });
    if (!reduceMotion) animation.start();
    return animation;
  }, [entrance, reduceMotion]);

  useEffect(() => {
    if (step !== 0) return;
    const animation = playIntro();
    return () => animation.stop();
  }, [step, playIntro]);

  useEffect(() => {
    scroll.current?.scrollTo({ y: 0, animated: false });
    setDemo(null);
    setError(null);
    hold.stopAnimation(); hold.setValue(0);
  }, [step, hold]);

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (busy) return true;
      if (demo !== null) { setDemo(null); return true; }
      if (step > 0) { setStep((current) => current - 1); return true; }
      if (onClose) { onClose(); return true; }
      return false;
    });
    return () => subscription.remove();
  }, [busy, demo, step, onClose]);

  useEffect(() => () => { entrance.stopAnimation(); hold.stopAnimation(); }, [entrance, hold]);

  async function finish() {
    if (finishing.current) return;
    finishing.current = true; setBusy(true); setError(null);
    try { await onFinish(alerts && !alertsBlocked); }
    catch { setError('Couldn’t finish setup. Please try again.'); }
    finally { finishing.current = false; setBusy(false); }
  }

  const copy = COPY[step]!;
  const selectedDemo = demo === null ? null : DEMO[demo]!;
  const primary = step < 2 ? 'Continue' : onClose ? 'Back to Directly' : 'Open Instagram';
  return <View style={[styles.root, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
    <StatusBar style={light ? 'dark' : 'light'} />
    <View style={styles.page}>
      <View style={styles.toolbar}>
        <View style={styles.brand}><Image source={require('../../assets/icon.png')} style={styles.brandIcon} accessible={false} /><Text style={styles.brandName}>Directly</Text></View>
        {onClose ? <Pressable accessibilityRole="button" accessibilityLabel="Close welcome" disabled={busy} onPress={onClose} style={styles.quietAction}><Text style={styles.link}>Close</Text></Pressable>
          : step < 2 ? <Pressable accessibilityRole="button" onPress={() => setStep(2)} style={styles.quietAction}><Text style={styles.link}>Skip intro</Text></Pressable> : null}
      </View>

      <ScrollView ref={scroll} style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {step === 0 ? <View style={styles.hero}>
          <View style={StyleSheet.absoluteFill} pointerEvents="none" accessible={false} accessibilityElementsHidden>
            <Svg width="100%" height="100%" viewBox="0 0 340 280">
              <Defs><LinearGradient id="orbit" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor={colors.accentText} stopOpacity="0.65" /><Stop offset="1" stopColor={colors.accent} stopOpacity="0.06" /></LinearGradient></Defs>
              <Circle cx="170" cy="140" r="128" stroke="url(#orbit)" strokeWidth="1" fill="none" />
              <Circle cx="170" cy="140" r="94" stroke="url(#orbit)" strokeWidth="1" fill="none" />
              <Circle cx="170" cy="140" r="62" fill={colors.accentSoft} />
              <Circle cx="74" cy="56" r="7" fill={colors.accentText} /><Circle cx="292" cy="172" r="5" fill={colors.accentText} /><Circle cx="99" cy="247" r="4" fill={colors.muted} />
            </Svg>
          </View>
          <Animated.View style={[styles.heroMark, { opacity: entrance, transform: [{ translateY: entrance.interpolate({ inputRange: [0, 1], outputRange: [22, 0] }) }, { scale: entrance.interpolate({ inputRange: [0, 1], outputRange: [0.82, 1] }) }] }]}>
            <Image source={require('../../assets/icon.png')} style={styles.heroIcon} accessible={false} />
          </Animated.View>
          <Text style={styles.heroCaption}>Less noise. More you.</Text>
        </View> : step === 1 ? <View style={styles.preview}>
          <View style={styles.previewHeader}>
            {selectedDemo ? <Pressable accessibilityRole="button" accessibilityLabel="Back to sample chats" onPress={() => setDemo(null)} style={styles.demoBack}><Text style={styles.link}>‹ Chats</Text></Pressable> : <Text style={styles.previewTitle}>Chats</Text>}
            <View style={styles.sampleBadge}><Text style={styles.sampleText}>DEMO</Text></View>
          </View>
          {selectedDemo ? <View style={styles.sampleThread}>
            <Text style={styles.sampleName}>{selectedDemo.name}</Text>
            <View style={styles.bubble}><Text style={styles.bubbleText}>{selectedDemo.message}</Text></View>
            <View style={styles.replyBubble}><Text style={styles.replyText}>Good to hear from you.</Text></View>
            <Text style={styles.demoHint}>A conversation. A natural place to stop.</Text>
          </View> : DEMO.map((person, index) => <Pressable key={person.name} accessibilityRole="button" accessibilityLabel={`Open sample conversation with ${person.name}`} onPress={() => setDemo(index)} android_ripple={{ color: colors.accentSoft }} style={styles.sampleRow}>
            <View style={[styles.avatar, index === 1 && { backgroundColor: colors.surface }]}><Text style={styles.initials}>{person.initials}</Text></View>
            <View style={styles.sampleCopy}><Text style={styles.sampleName}>{person.name}</Text><Text style={styles.sampleMessage}>{person.message}</Text></View>
            <Text style={styles.sampleTime}>{person.time}</Text>
          </Pressable>)}
          <View style={styles.previewFooter}><Text style={styles.demoHint}>Sample conversations · Tap to explore</Text></View>
        </View> : <View style={styles.privacyArt}>
          <Svg width={110} height={120} viewBox="0 0 100 110" accessible={false}>
            <Path d="M50 7 86 21v29c0 24-16 42-36 53C30 92 14 74 14 50V21Z" fill={colors.accentSoft} stroke={colors.accentText} strokeWidth="2" />
            <Rect x="35" y="43" width="30" height="27" rx="7" fill={colors.accent} /><Path d="M41 43v-8a9 9 0 0 1 18 0v8" stroke={colors.accentText} strokeWidth="3" fill="none" /><Circle cx="50" cy="55" r="3" fill="#fff" />
          </Svg>
          <Text style={styles.privacyCaption}>Personal, by design.</Text>
        </View>}

        <Text style={styles.eyebrow}>{copy.eyebrow}</Text>
        <Text accessibilityRole="header" style={[styles.title, (width < 360 || fontScale > 1.4) && { fontSize: 32 }]}>{copy.title}</Text>
        <Text style={styles.body}>{copy.body}</Text>

        {step === 0 ? <>
          <View style={styles.protections}>{['Feed', 'Explore', 'Endless Reels'].map((label) => <View style={styles.protection} key={label}><Text style={styles.protectionLabel}>{label}</Text><Text style={styles.protectionState}>Blocked</Text></View>)}</View>
          <Pressable accessibilityRole="button" accessibilityLabel="Replay welcome animation" accessibilityHint="Tap or hold to replay" delayLongPress={600} onPress={() => { playIntro(); }} onLongPress={() => { playIntro(); hold.setValue(0); }}
            onPressIn={() => { hold.setValue(0); if (!reduceMotion) Animated.timing(hold, { toValue: 1, duration: 600, useNativeDriver: false }).start(); }} onPressOut={() => { hold.stopAnimation(); hold.setValue(0); }} style={styles.replay}>
            <Svg width={44} height={44} viewBox="0 0 44 44" accessible={false}><Circle cx="22" cy="22" r="18" stroke={colors.border} strokeWidth="2" fill="none" /><AnimatedCircle cx="22" cy="22" r="18" stroke={colors.accentText} strokeWidth="2" fill="none" strokeDasharray="113.1" strokeDashoffset={hold.interpolate({ inputRange: [0, 1], outputRange: [113.1, 0] })} rotation="-90" origin="22,22" /><Path d="M18 15v14l11-7Z" fill={colors.accentText} /></Svg>
            <Text style={styles.link}>Hold to replay</Text>
          </Pressable>
        </> : step === 1 ? <View style={styles.featureNote}><Text style={styles.featureTitle}>A little more intentional.</Text><Text style={styles.featureBody}>Stories stay off until you choose. Shared media opens one item at a time.</Text></View>
          : <>
            <View style={styles.facts}>{['No Directly account to create', 'No message reading or analytics', 'No Instagram-data backend'].map((fact) => <View key={fact} style={styles.fact}><Text accessible={false} style={styles.check}>✓</Text><Text style={styles.factText}>{fact}</Text></View>)}</View>
            <View style={[styles.alertChoice, fontScale > 1.6 && { flexDirection: 'column', alignItems: 'stretch' }]}>
              <View style={styles.alertCopy}><Text style={styles.featureTitle}>Local message alerts</Text><Text style={styles.featureBody}>{alertsBlocked ? 'Alerts are off in your device settings. You can change this later in settings.' : 'While Directly is running, an unread-count increase can show an alert. Delivery while closed isn’t supported. Permission is requested after sign-in.'}</Text></View>
              <SettingsSwitch accessibilityLabel="Local message alerts" accessibilityHint={alertsBlocked ? 'Disabled by device settings' : 'Request permission after sign-in. Alerts while the app is closed are not supported.'} disabled={busy || alertsBlocked} style={fontScale > 1.6 ? { alignSelf: 'flex-start' } : undefined} value={alerts && !alertsBlocked} onValueChange={setAlerts} />
            </View>
            <Text style={styles.independent}>Directly is independent and isn’t affiliated with Instagram or Meta.</Text>
          </>}
        {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.progressRow}>
          <View style={styles.dots} accessible accessibilityLabel={`Welcome, step ${step + 1} of 3`}>{[0, 1, 2].map((index) => <View key={index} style={[styles.dot, step === index && styles.activeDot]} />)}</View>
          {step > 0 ? <Pressable accessibilityRole="button" disabled={busy} onPress={() => setStep((current) => current - 1)} style={styles.quietAction}><Text style={styles.link}>Back</Text></Pressable> : <Text style={styles.footerHint}>Make space for what matters.</Text>}
        </View>
        {Platform.OS === 'ios' ? <Glass isInteractive cornerRadius={28}><Pressable accessibilityRole="button" accessibilityState={{ busy, disabled: busy }} disabled={busy} onPress={() => step < 2 ? setStep(step + 1) : void finish()} style={styles.primary}>{busy ? <ActivityIndicator color={colors.text} /> : <Text style={styles.iosPrimaryText}>{primary} <Text accessible={false}>→</Text></Text>}</Pressable></Glass>
          : <Pressable accessibilityRole="button" accessibilityState={{ busy, disabled: busy }} disabled={busy} android_ripple={{ color: '#ffffff33' }} onPress={() => step < 2 ? setStep(step + 1) : void finish()} style={[styles.primary, styles.androidPrimary]}>{busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.androidPrimaryText}>{primary} →</Text>}</Pressable>}
      </View>
    </View>
  </View>;
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg }, page: { flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center' },
  toolbar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 24, paddingVertical: 8, gap: 12 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10, flexShrink: 1 }, brandIcon: { width: 30, height: 30, borderRadius: 8 }, brandName: { color: colors.text, fontSize: 21, fontWeight: '700', letterSpacing: -0.6 },
  quietAction: { minHeight: 48, minWidth: 48, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 8 }, link: { color: colors.accentText, fontSize: 14, fontWeight: '600' },
  scroll: { flex: 1 }, content: { paddingHorizontal: 24, paddingBottom: 20, gap: 16 },
  hero: { height: 280, alignItems: 'center', justifyContent: 'center', marginVertical: 4 }, heroMark: { alignItems: 'center' }, heroIcon: { width: 88, height: 88, borderRadius: 23 }, heroCaption: { position: 'absolute', bottom: 12, color: colors.muted, fontSize: 13, letterSpacing: 1 },
  eyebrow: { color: colors.accentText, fontSize: 11, letterSpacing: 1.5, fontWeight: '700' }, title: { color: colors.text, fontSize: Platform.OS === 'ios' ? 40 : 38, fontWeight: Platform.OS === 'ios' ? '700' : '500', letterSpacing: -1.2 }, body: { color: colors.muted, fontSize: 16, lineHeight: 25 },
  protections: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, protection: { backgroundColor: colors.surfaceRaised, borderRadius: 14, paddingVertical: 10, paddingHorizontal: 12, gap: 4 }, protectionLabel: { color: colors.text, fontSize: 12, fontWeight: '600' }, protectionState: { color: colors.muted, fontSize: 11 }, replay: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', minHeight: 48 },
  preview: { backgroundColor: colors.surfaceRaised, borderRadius: Platform.OS === 'ios' ? 28 : 24, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border, marginTop: 16, overflow: 'hidden' },
  previewHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 18, gap: 10 }, previewTitle: { color: colors.text, fontSize: 24, fontWeight: '700' }, sampleBadge: { backgroundColor: colors.accentSoft, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 5 }, sampleText: { color: colors.accentText, fontSize: 10, letterSpacing: 1, fontWeight: '700' },
  sampleRow: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 12, minHeight: 76 }, avatar: { width: 44, height: 44, backgroundColor: colors.accentSoft, borderRadius: 22, alignItems: 'center', justifyContent: 'center' }, initials: { color: colors.accentText, fontSize: 18, fontWeight: '600' }, sampleCopy: { flex: 1, gap: 5 }, sampleName: { color: colors.text, fontSize: 14, fontWeight: '600' }, sampleMessage: { color: colors.muted, fontSize: 12, lineHeight: 18 }, sampleTime: { color: colors.muted, fontSize: 10, flexShrink: 1 }, previewFooter: { padding: 16, borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.border }, demoHint: { color: colors.muted, fontSize: 12, lineHeight: 19 },
  demoBack: { minHeight: 48, justifyContent: 'center' }, sampleThread: { padding: 18, gap: 16 }, bubble: { padding: 14, backgroundColor: colors.surface, borderRadius: 18, borderBottomLeftRadius: 4, alignSelf: 'flex-start', maxWidth: '90%' }, bubbleText: { color: colors.text, fontSize: 14 }, replyBubble: { padding: 14, backgroundColor: colors.accent, borderRadius: 18, borderBottomRightRadius: 4, alignSelf: 'flex-end', maxWidth: '90%' }, replyText: { color: '#fff', fontSize: 14 },
  featureNote: { padding: 18, gap: 6, backgroundColor: colors.surfaceRaised, borderRadius: Platform.OS === 'ios' ? 16 : 20 }, featureTitle: { color: colors.text, fontSize: 15, fontWeight: '600' }, featureBody: { color: colors.muted, fontSize: 13, lineHeight: 21 },
  privacyArt: { alignItems: 'center', justifyContent: 'center', gap: 14, paddingVertical: 28 }, privacyCaption: { color: colors.accentText, fontSize: 13, fontWeight: '500' }, facts: { gap: 14, marginVertical: 4 }, fact: { flexDirection: 'row', gap: 10, alignItems: 'center' }, check: { color: colors.accentText, fontSize: 17 }, factText: { color: colors.text, fontSize: 14, flex: 1 },
  alertChoice: { flexDirection: 'row', gap: 18, alignItems: 'center', padding: 18, borderRadius: Platform.OS === 'ios' ? 16 : 20, backgroundColor: colors.surfaceRaised }, alertCopy: { flexGrow: 1, flexShrink: 1, gap: 6 }, independent: { color: colors.muted, fontSize: 12, lineHeight: 19 },
  footer: { paddingHorizontal: 24, paddingBottom: 16, paddingTop: 4, gap: 8 }, progressRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 48, gap: 12 }, dots: { flexDirection: 'row', gap: 6, alignItems: 'center' }, dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.border }, activeDot: { width: 24, backgroundColor: colors.accentText }, footerHint: { color: colors.muted, fontSize: 11, flexShrink: 1 },
  primary: { minHeight: 56, paddingVertical: 16, paddingHorizontal: 24, alignItems: 'center', justifyContent: 'center' }, androidPrimary: { borderRadius: 28, backgroundColor: colors.accent, overflow: 'hidden' }, iosPrimaryText: { color: colors.text, fontSize: 17, fontWeight: '600', textAlign: 'center' }, androidPrimaryText: { color: '#fff', fontSize: 16, fontWeight: '600', textAlign: 'center' }, error: { color: colors.danger, fontSize: 14 },
});
