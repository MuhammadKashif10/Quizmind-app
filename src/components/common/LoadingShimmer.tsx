import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, ViewStyle } from 'react-native';
import { Colors } from '../../constants/colors';
import { Theme } from '../../constants/theme';

interface ShimmerProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

export const Shimmer: React.FC<ShimmerProps> = ({
  width = '100%',
  height = 20,
  borderRadius = Theme.borderRadius.sm,
  style,
}) => {
  const shimmerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.timing(shimmerAnim, { toValue: 0, duration: 800, useNativeDriver: true }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, []);

  const opacity = shimmerAnim.interpolate({ inputRange: [0, 1], outputRange: [0.3, 0.7] });

  return (
    <Animated.View
      style={[
        { width: width as number, height, borderRadius, backgroundColor: Colors.shimmer2, opacity },
        style,
      ]}
    />
  );
};

export const CardShimmer: React.FC = () => (
  <View style={styles.card}>
    <Shimmer width="100%" height={140} borderRadius={12} />
    <View style={styles.cardContent}>
      <Shimmer width="70%" height={16} style={styles.mb8} />
      <Shimmer width="50%" height={12} style={styles.mb8} />
      <Shimmer width="40%" height={12} />
    </View>
  </View>
);

export const ListItemShimmer: React.FC = () => (
  <View style={styles.listItem}>
    <Shimmer width={48} height={48} borderRadius={8} />
    <View style={styles.listContent}>
      <Shimmer width="60%" height={14} style={styles.mb8} />
      <Shimmer width="40%" height={12} />
    </View>
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: Theme.borderRadius.lg,
    overflow: 'hidden',
    marginBottom: Theme.spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardContent: {
    padding: Theme.spacing.md,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Theme.spacing.md,
    backgroundColor: Colors.card,
    borderRadius: Theme.borderRadius.lg,
    marginBottom: Theme.spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  listContent: {
    flex: 1,
    marginLeft: Theme.spacing.md,
  },
  mb8: {
    marginBottom: 8,
  },
});
