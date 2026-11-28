import React from 'react';
import { Switch, type SwitchProps } from 'react-native';
import { useColors } from '../theme';

/** Keep each platform's native thumb, off state and disabled treatment. */
export function SettingsSwitch(props: SwitchProps) {
  const colors = useColors();
  return <Switch hitSlop={{ top: 10, bottom: 10 }} {...props} trackColor={{ true: colors.accent }} />;
}
