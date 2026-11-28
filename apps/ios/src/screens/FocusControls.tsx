import React, { useEffect, useState } from 'react';
import { AccessibilityInfo, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Settings } from '@directly/core';
import { useColors, type Palette } from '../theme';
import { Glass } from '../components/Glass';
import { SettingsSwitch } from '../components/SettingsSwitch';

type Props = { visible: boolean; settings: Settings; onChange: (settings: Settings) => void; onClose: () => void };
export function FocusControls({ visible, settings, onChange, onClose }: Props) {
  const colors = useColors();
  const styles = makeStyles(colors);
  const insets = useSafeAreaInsets();
  const { height, fontScale } = useWindowDimensions();
  const [reduceMotion, setReduceMotion] = useState(true);
  useEffect(() => {
    let alive = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((v) => { if (alive) setReduceMotion(v); });
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => { alive = false; sub.remove(); };
  }, []);
  const ios = Platform.OS === 'ios';
  const full = height < 650 || fontScale > 1.4;
  const done = <Pressable accessibilityRole="button" onPress={onClose} style={styles.done} android_ripple={{ color: '#6c5ce733' }}><Text style={styles.doneText}>Done</Text></Pressable>;
  function toggle(key: keyof Settings, label: string, detail: string, disabled = false, last = false) {
    return <View style={[styles.row, last && styles.lastRow, fontScale > 1.6 && styles.stacked]} key={key}>
      <View style={styles.copy}><Text style={styles.label}>{label}</Text><Text style={styles.detail}>{detail}</Text></View>
      <SettingsSwitch style={fontScale > 1.6 ? { alignSelf: 'flex-start' } : undefined} accessibilityLabel={label} accessibilityHint={detail} disabled={disabled} value={settings[key]}
        onValueChange={(value) => onChange({ ...settings, [key]: value })} />
    </View>;
  }
  return <Modal visible={visible} onRequestClose={onClose} animationType={reduceMotion ? 'none' : 'slide'}
    allowSwipeDismissal={ios && !full} presentationStyle={ios ? (full ? 'fullScreen' : 'pageSheet') : 'overFullScreen'} transparent={!ios} statusBarTranslucent={!ios} navigationBarTranslucent={!ios}>
    <View style={[styles.frame, !ios && styles.androidFrame]}>
      {!ios && !full && <Pressable style={StyleSheet.absoluteFill} accessibilityRole="button" accessibilityLabel="Dismiss Focus controls" onPress={onClose} />}
      <View accessibilityViewIsModal style={[styles.sheet, !ios && styles.androidSheet, !ios && !full && { maxHeight: height * 0.85 }, full && { borderTopLeftRadius: 0, borderTopRightRadius: 0, maxWidth: '100%', paddingTop: insets.top }, { paddingBottom: insets.bottom }]}>
        {!ios && !full && <View style={styles.handle} />}
        <View style={styles.header}><Text accessibilityRole="header" style={styles.title}>Focus controls</Text>
          {ios ? <Glass isInteractive cornerRadius={24}>{done}</Glass> : done}</View>
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.detail}>Choose what stays out of your way.</Text>
          <Text accessibilityRole="header" style={styles.section}>Always protected</Text>
          <View style={styles.group}>{['Feed', 'Explore', 'Endless Reels'].map((name, index) => <View key={name} style={[styles.row, index === 2 && styles.lastRow]} accessible accessibilityLabel={`${name}, blocked`}>
            <Text style={styles.label}>{name}</Text><Text style={styles.blocked}>Blocked</Text>
          </View>)}</View>
          <Text accessibilityRole="header" style={styles.section}>Reels shared with you</Text>
          <View style={styles.group}>{toggle('allowReelsFromDms', 'Allow shared reels', 'One reel or post from a DM or profile. No next-item browsing.', false, true)}</View>
          <Text accessibilityRole="header" style={styles.section}>Stories</Text>
          <View style={styles.group}>
            {toggle('allowStories', 'Allow stories', 'Off by default. Choose a person to watch.')}
            {toggle('storiesAutoAdvance', 'Continue to another friend', settings.allowStories ? 'When off, stop after the friend you chose. When on, continue only to people in the available story list.' : 'Turn on stories to change this.', !settings.allowStories, true)}
          </View>
        </ScrollView>
      </View>
    </View>
  </Modal>;
}
const makeStyles = (colors: Palette) => StyleSheet.create({
  frame: { flex: 1, backgroundColor: colors.bg }, androidFrame: { backgroundColor: '#0008', justifyContent: 'flex-end' },
  sheet: { flex: 1, backgroundColor: colors.bg }, androidSheet: { flex: 1, backgroundColor: colors.surface, width: '100%', maxWidth: 640, alignSelf: 'center', borderTopLeftRadius: 28, borderTopRightRadius: 28, overflow: 'hidden' },
  handle: { alignSelf: 'center', width: 32, height: 4, borderRadius: 2, backgroundColor: colors.muted, marginTop: 12 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 16, gap: 8 },
  title: { flex: 1, color: colors.text, fontSize: Platform.OS === 'ios' ? 22 : 24, fontWeight: Platform.OS === 'ios' ? '700' : '400' }, done: { minHeight: 48, minWidth: 48, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center' },
  doneText: { color: colors.accentText, fontSize: 16, fontWeight: '600' }, content: { padding: 20, paddingBottom: 40, gap: 12 },
  section: { color: Platform.OS === 'ios' ? colors.muted : colors.accentText, fontSize: Platform.OS === 'ios' ? 13 : 14, fontWeight: '600', textTransform: Platform.OS === 'ios' ? 'uppercase' : 'none', marginTop: 12 }, group: { borderRadius: Platform.OS === 'ios' ? 12 : 20, backgroundColor: colors.surfaceRaised, paddingHorizontal: 16 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: Platform.OS === 'ios' ? 56 : 64, paddingVertical: 14, gap: 16, borderBottomWidth: Platform.OS === 'ios' ? StyleSheet.hairlineWidth : 0, borderColor: colors.border },
  lastRow: { borderBottomWidth: 0 }, stacked: { flexDirection: 'column', alignItems: 'stretch' },
  copy: { flexShrink: 1, flexGrow: 1, gap: 4 }, label: { fontSize: Platform.OS === 'ios' ? 17 : 16, color: colors.text, flexShrink: 1 }, detail: { fontSize: 14, lineHeight: 21, color: colors.muted }, blocked: { fontSize: 14, color: colors.muted },
});
