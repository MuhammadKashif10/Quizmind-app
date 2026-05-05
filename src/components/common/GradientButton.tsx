import React from 'react';
import { Pressable, Text, StyleSheet, ActivityIndicator, Platform, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Colors } from '../../constants/colors';
import { Theme } from '../../constants/theme';

interface GradientButtonProps {
  title: string;
  onPress: () => void;
  isLoading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'gradient' | 'outline' | 'ghost';
}

export const GradientButton: React.FC<GradientButtonProps> = ({
  title,
  onPress,
  isLoading = false,
  disabled = false,
  style,
  size = 'md',
  variant = 'gradient',
}) => {
  const handlePress = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    onPress();
  };

  const heights: Record<string, number> = { sm: 40, md: 52, lg: 60 };
  const fontSizes: Record<string, number> = { sm: 13, md: 15, lg: 17 };

  if (variant === 'outline') {
    return (
      <Pressable
        style={[styles.outlineButton, { height: heights[size] }, disabled && styles.disabled, style]}
        onPress={handlePress}
        disabled={disabled || isLoading}
      >
        {isLoading ? (
          <ActivityIndicator color={Colors.primary} size="small" />
        ) : (
          <Text style={[styles.outlineText, { fontSize: fontSizes[size] }]}>{title}</Text>
        )}
      </Pressable>
    );
  }

  if (variant === 'ghost') {
    return (
      <Pressable
        style={[styles.ghostButton, { height: heights[size] }, disabled && styles.disabled, style]}
        onPress={handlePress}
        disabled={disabled || isLoading}
      >
        {isLoading ? (
          <ActivityIndicator color={Colors.textSecondary} size="small" />
        ) : (
          <Text style={[styles.ghostText, { fontSize: fontSizes[size] }]}>{title}</Text>
        )}
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled || isLoading}
      style={[{ borderRadius: Theme.borderRadius.md, overflow: 'hidden' }, disabled && styles.disabled, style]}
    >
      <LinearGradient
        colors={[Colors.gradientStart, Colors.gradientEnd]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={[styles.gradient, { height: heights[size] }]}
      >
        {isLoading ? (
          <ActivityIndicator color={Colors.textPrimary} size="small" />
        ) : (
          <Text style={[styles.gradientText, { fontSize: fontSizes[size] }]}>{title}</Text>
        )}
      </LinearGradient>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  gradient: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Theme.spacing.lg,
  },
  gradientText: {
    color: Colors.textPrimary,
    fontFamily: 'Poppins_700Bold',
    letterSpacing: 0.3,
  },
  outlineButton: {
    borderWidth: 1.5,
    borderColor: Colors.primary,
    borderRadius: Theme.borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Theme.spacing.lg,
  },
  outlineText: {
    color: Colors.primary,
    fontFamily: 'Poppins_700Bold',
    letterSpacing: 0.3,
  },
  ghostButton: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Theme.spacing.lg,
  },
  ghostText: {
    color: Colors.textSecondary,
    fontFamily: 'Inter_400Regular',
  },
  disabled: {
    opacity: 0.5,
  },
});
