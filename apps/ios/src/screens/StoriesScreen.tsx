import React from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { StoryRing } from '@directly/core';
import { useColors, type Palette, spacing } from '../theme';
import { Glass } from '../components/Glass';

type Props = { stories: StoryRing[]; enabled: boolean; autoAdvance: boolean; onOpen: (user: string) => void; onSettings: () => void; bottomInset?: number };
export function StoriesScreen({ stories, enabled, autoAdvance, onOpen, onSettings, bottomInset = 110 }: Props) {
  const colors = useColors();
  const styles = makeStyles(colors);
  const settingsAction = <Pressable accessibilityRole="button" android_ripple={{ color: colors.accentSoft }} onPress={onSettings} style={[styles.button, Platform.OS === 'ios' && styles.glassButton]}><Text style={[styles.buttonText, Platform.OS === 'ios' && { color: colors.text }]}>Story settings</Text></Pressable>;
  return <ScrollView style={styles.root} contentContainerStyle={[styles.content, { paddingBottom: bottomInset + spacing.lg }]}>
    <Text accessibilityRole="header" style={styles.title}>Stories</Text>
    <Text style={styles.note}>{!enabled ? 'Stories are off. Turn them on in More when you want to watch.' : autoAdvance ? 'Continue only to people in the available story list. Turn this off in More to stop after one person.' : 'Choose a person. Stop after their stories.'}</Text>
    {enabled && stories.length > 0 ? <View style={styles.rings}>{stories.map((story) => <Pressable key={story.username} accessibilityRole="button"
      accessibilityLabel={`Open ${story.username}’s stories${story.seen ? ', seen' : ''}`} android_ripple={{ color: colors.accentSoft }} onPress={() => onOpen(story.username)} style={styles.person}>
      <View style={[styles.ring, story.seen && styles.seen]}><Text style={styles.initial}>{story.username[0]?.toUpperCase()}</Text></View>
      <Text style={styles.name}>{story.username}</Text>
    </Pressable>)}</View> : <View style={styles.empty}><Text style={styles.heading}>{enabled ? 'No stories available here' : 'Your people, at your pace'}</Text>
      <Text style={styles.note}>{enabled ? 'Instagram hasn’t exposed story links on this page. Open a friend’s profile, then return to Stories. Directly won’t open the feed to populate this list.' : 'Stories stay off by default. Your messages are always available in Chats.'}</Text></View>}
    {Platform.OS === 'ios' ? <Glass isInteractive cornerRadius={24} style={styles.glassAction}>{settingsAction}</Glass> : settingsAction}
  </ScrollView>;
}
const makeStyles = (colors: Palette) => StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg }, content: { padding: Platform.OS === 'ios' ? 20 : 16, gap: 18 },
  title: { color: colors.text, fontSize: Platform.OS === 'ios' ? 34 : 28, fontWeight: Platform.OS === 'ios' ? '700' : '400' }, note: { color: colors.muted, fontSize: 14, lineHeight: 21 },
  rings: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 }, person: { width: 88, alignItems: 'center', gap: 9 },
  ring: { width: 66, height: 66, borderRadius: 33, borderWidth: 3, borderColor: colors.accentText, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  seen: { borderColor: colors.muted }, initial: { color: colors.text, fontSize: 24 }, name: { color: colors.text, textAlign: 'center', fontSize: 12 },
  empty: { paddingVertical: 32, gap: 12 }, heading: { color: colors.text, fontSize: 20, fontWeight: '600' },
  button: { alignSelf: 'flex-start', backgroundColor: colors.accent, padding: 14, borderRadius: Platform.OS === 'ios' ? 12 : 24, minHeight: 48, justifyContent: 'center', overflow: 'hidden' }, buttonText: { color: '#fff', fontWeight: '600' },
  glassAction: { alignSelf: 'flex-start' }, glassButton: { alignSelf: 'stretch', backgroundColor: 'transparent', minHeight: 48, justifyContent: 'center', paddingHorizontal: 18 },
});
