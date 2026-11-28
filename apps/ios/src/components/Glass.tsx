import React, { useEffect, useState } from 'react';
import { AccessibilityInfo, Platform, StyleSheet, View, type ViewProps } from 'react-native';

import { useColors } from '../theme';
import { GlassView, isLiquidGlassAvailable, isGlassEffectAPIAvailable } from 'expo-glass-effect';

type Props = ViewProps & {
  /** Native touch feedback for a glass control containing pressable children. */
  isInteractive?: boolean;
  /** Corner radius of the shell; 0 for edge-to-edge bars. */
  cornerRadius?: number;
};

/**
 * Native Liquid Glass on supported iOS builds; readable opaque fallback elsewhere.
 *
 * Reduce Transparency is observed live and defaults to the safe opaque state.
 */
export function Glass({ children, style, cornerRadius = 18, isInteractive = false, ...viewProps }: Props) {
  const colors = useColors();
  const [contrast, setContrast] = useState(true);
  const [opaque, setOpaque] = useState(true);
  let available = false;
  try { available = Platform.OS === 'ios' && isLiquidGlassAvailable() && isGlassEffectAPIAvailable(); } catch { /* native rebuild pending */ }
  useEffect(() => {
    if (!available) return;
    let alive = true;
    void AccessibilityInfo.isReduceTransparencyEnabled().then((value) => { if (alive) setOpaque(value); }).catch(() => undefined);
    void AccessibilityInfo.isDarkerSystemColorsEnabled().then((value) => { if (alive) setContrast(value); }).catch(() => undefined);
    const contrastSub = AccessibilityInfo.addEventListener('darkerSystemColorsChanged', setContrast);
    const sub = AccessibilityInfo.addEventListener('reduceTransparencyChanged', setOpaque);
    return () => { alive = false; sub.remove(); contrastSub.remove(); };
  }, [available]);
  if (!opaque && !contrast && available) return <GlassView {...viewProps} glassEffectStyle="regular" colorScheme="auto" isInteractive={isInteractive} style={[styles.shell, { borderRadius: cornerRadius }, style]}>{children}</GlassView>;
  return <View {...viewProps} style={[styles.shell, { borderRadius: cornerRadius }, style, { backgroundColor: colors.surfaceRaised, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border }]}>{children}</View>;
}

const styles = StyleSheet.create({
  shell: {
    overflow: 'hidden',
  },
});
