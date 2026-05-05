import React, { useRef, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, Pressable,
  Dimensions, Animated,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BookOpen, Upload, Brain } from 'lucide-react-native';
import { Colors } from '@/src/constants/colors';
import { Theme } from '@/src/constants/theme';
import { GradientButton } from '@/src/components/common/GradientButton';

const { width } = Dimensions.get('window');

const slides = [
  {
    id: '1',
    Icon: BookOpen,
    iconColor: Colors.highlight,
    bg: Colors.primary + '33',
    title: 'Explore Our Library',
    subtitle: 'Browse thousands of documents and study materials across all subjects',
  },
  {
    id: '2',
    Icon: Upload,
    iconColor: Colors.accent,
    bg: Colors.accent + '33',
    title: 'Upload Your Content',
    subtitle: 'Upload PDFs, photos of notes, or paste any text to create your own quizzes',
  },
  {
    id: '3',
    Icon: Brain,
    iconColor: Colors.success,
    bg: Colors.success + '33',
    title: 'AI Generates Your Quiz',
    subtitle: 'Smart quizzes created instantly from your content using advanced AI',
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const flatListRef = useRef<FlatList>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollX = useRef(new Animated.Value(0)).current;

  const goNext = async () => {
    if (currentIndex < slides.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
    } else {
      await finish();
    }
  };

  const finish = async () => {
    await AsyncStorage.setItem('onboarding_done', 'true');
    router.replace('/(auth)/login');
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <Pressable style={styles.skipBtn} onPress={finish}>
        <Text style={styles.skipText}>Skip</Text>
      </Pressable>

      <Animated.FlatList
        ref={flatListRef}
        data={slides}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.id}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], {
          useNativeDriver: false,
        })}
        onMomentumScrollEnd={(e) => {
          setCurrentIndex(Math.round(e.nativeEvent.contentOffset.x / width));
        }}
        renderItem={({ item }) => (
          <View style={[styles.slide, { width }]}>
            <View style={[styles.iconContainer, { backgroundColor: item.bg }]}>
              <item.Icon color={item.iconColor} size={64} strokeWidth={1.5} />
            </View>
            <Text style={styles.slideTitle}>{item.title}</Text>
            <Text style={styles.slideSubtitle}>{item.subtitle}</Text>
          </View>
        )}
      />

      <View style={styles.footer}>
        <View style={styles.dotsRow}>
          {slides.map((_, i) => {
            const inputRange = [(i - 1) * width, i * width, (i + 1) * width];
            const dotWidth = scrollX.interpolate({ inputRange, outputRange: [8, 24, 8], extrapolate: 'clamp' });
            const opacity = scrollX.interpolate({ inputRange, outputRange: [0.4, 1, 0.4], extrapolate: 'clamp' });
            return (
              <Animated.View
                key={i}
                style={[styles.dot, { width: dotWidth, opacity, backgroundColor: Colors.accent }]}
              />
            );
          })}
        </View>

        <GradientButton
          title={currentIndex === slides.length - 1 ? 'Get Started' : 'Next'}
          onPress={goNext}
          style={styles.button}
          size="lg"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  skipBtn: {
    position: 'absolute',
    top: 60,
    right: 24,
    zIndex: 10,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  skipText: {
    color: Colors.textSecondary,
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
  },
  slide: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  iconContainer: {
    width: 140,
    height: 140,
    borderRadius: 70,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Theme.spacing.xl,
  },
  slideTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: Theme.fontSize.xxl,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: Theme.spacing.md,
  },
  slideSubtitle: {
    fontFamily: 'Inter_400Regular',
    fontSize: Theme.fontSize.md,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
  footer: {
    paddingHorizontal: Theme.spacing.xl,
    paddingBottom: Theme.spacing.xl,
    alignItems: 'center',
    gap: Theme.spacing.lg,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
  button: {
    width: '100%',
  },
});
