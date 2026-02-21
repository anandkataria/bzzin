import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { COLORS, RADIUS, FONTS, SPACING } from '../constants/theme';

interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  variant?: 'default' | 'filled' | 'outline';
  style?: ViewStyle;
  disabled?: boolean;
}

export const Chip: React.FC<ChipProps> = ({
  label,
  selected = false,
  onPress,
  variant = 'default',
  style,
  disabled = false,
}) => {
  const chipStyles = [
    styles.chip,
    variant === 'filled' && styles.filled,
    variant === 'outline' && styles.outline,
    selected && styles.selected,
    disabled && styles.disabled,
    style,
  ];

  const textStyles = [
    styles.text,
    variant === 'filled' && styles.textFilled,
    selected && styles.textSelected,
  ];

  if (onPress) {
    return (
      <TouchableOpacity
        style={chipStyles}
        onPress={onPress}
        disabled={disabled}
        activeOpacity={0.7}
      >
        <Text style={textStyles}>{label}</Text>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity style={chipStyles} activeOpacity={1}>
      <Text style={textStyles}>{label}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  chip: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filled: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primaryLight,
  },
  outline: {
    backgroundColor: 'transparent',
    borderColor: COLORS.border,
  },
  selected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  disabled: {
    opacity: 0.5,
  },
  text: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '500',
    color: COLORS.text,
  },
  textFilled: {
    color: COLORS.primaryDark,
  },
  textSelected: {
    color: COLORS.textOnPrimary,
  },
});
