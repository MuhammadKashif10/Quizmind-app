import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Gamepad2, Download, CheckCircle } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { Colors } from '@/src/constants/colors';
import { Theme } from '@/src/constants/theme';
import { useQuizStore } from '@/src/stores/quizStore';
import { downloadQuizSolutionPdf } from '@/src/utils/quizPdf';

export default function QuizSuccessScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { questions, sourceTitle, config } = useQuizStore();
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

  const difficulty = config?.difficulty || 'Medium';

  const handlePlayQuiz = () => {
    router.replace('/quiz-play');
  };

  const handleDownloadSolution = async () => {
    if (!questions || questions.length === 0) {
      Alert.alert('Error', 'No quiz questions found. Please generate a quiz first.');
      return;
    }

    setIsGeneratingPDF(true);
    try {
      await downloadQuizSolutionPdf(questions, difficulty, sourceTitle || 'Quiz');
    } catch (error: any) {
      console.error('PDF generation error:', error);
      Alert.alert('Error', 'Failed to generate PDF: ' + (error.message || 'Unknown error'));
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const handleBack = () => {
    router.back();
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <View style={styles.headerIcon}>
          <CheckCircle color={Colors.success} size={32} />
        </View>
        <Text style={styles.headerTitle}>Quiz Generated!</Text>
        <Text style={styles.headerSubtitle}>{questions.length} questions ready</Text>
      </View>

      <View style={styles.branding}>
        <Text style={styles.brandingText}>QuizMind AI</Text>
      </View>

      <View style={styles.optionsContainer}>
        <Pressable style={styles.optionCard} onPress={handlePlayQuiz}>
          <LinearGradient
            colors={['#1A73E8', '#FF6B00']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.optionGradient}
          >
            <View style={styles.optionIconBox}>
              <Gamepad2 color="white" size={28} />
            </View>
            <View style={styles.optionTextContainer}>
              <Text style={styles.optionTitle}>Play Quiz</Text>
              <Text style={styles.optionSubtitle}>
                Test yourself interactively{'\n'}with timer and scoring
              </Text>
            </View>
            <View style={styles.optionArrow}>
              <Text style={styles.optionArrowText}>{'>'}</Text>
            </View>
          </LinearGradient>
        </Pressable>

        <Pressable
          style={[styles.optionCard, styles.optionCardSecondary]}
          onPress={handleDownloadSolution}
          disabled={isGeneratingPDF}
        >
          <View style={styles.optionSecondary}>
            <View style={[styles.optionIconBox, styles.optionIconBoxSecondary]}>
              {isGeneratingPDF ? (
                <ActivityIndicator color={Colors.primary} size={24} />
              ) : (
                <Download color={Colors.primary} size={28} />
              )}
            </View>
            <View style={styles.optionTextContainer}>
              <Text style={[styles.optionTitle, styles.optionTitleSecondary]}>
                Download Solution
              </Text>
              <Text style={styles.optionSubtitleSecondary}>
                Get a PDF with all questions,{'\n'}answers and explanations
              </Text>
            </View>
            {!isGeneratingPDF && (
              <View style={styles.optionArrow}>
                <Text style={styles.optionArrowTextSecondary}>{'>'}</Text>
              </View>
            )}
          </View>
        </Pressable>
      </View>

      <View style={[styles.bottomSection, { paddingBottom: insets.bottom + 24 }]}>
        <Pressable style={styles.backButton} onPress={handleBack}>
          <Text style={styles.backButtonText}>{'<'} Back to Configure</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D1B2A',
  },
  header: {
    alignItems: 'center',
    paddingTop: 40,
    paddingHorizontal: Theme.spacing.md,
  },
  headerIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Colors.success + '20',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  headerTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 28,
    color: '#FFFFFF',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontFamily: 'Inter_400Regular',
    fontSize: 16,
    color: '#A8B8CC',
  },
  branding: {
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 32,
  },
  brandingText: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 14,
    color: '#1A73E8',
    letterSpacing: 1,
  },
  optionsContainer: {
    flex: 1,
    paddingHorizontal: 20,
    gap: 16,
  },
  optionCard: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  optionGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderRadius: 16,
  },
  optionIconBox: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  optionTextContainer: {
    flex: 1,
  },
  optionTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 20,
    color: '#FFFFFF',
    marginBottom: 4,
  },
  optionSubtitle: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    color: 'rgba(255,255,255,0.8)',
    lineHeight: 20,
  },
  optionArrow: {
    marginLeft: 12,
  },
  optionArrowText: {
    color: '#FFFFFF',
    fontSize: 18,
  },
  optionCardSecondary: {
    borderWidth: 2,
    borderColor: '#1A73E8',
    backgroundColor: '#0F1C2E',
    shadowOpacity: 0.2,
  },
  optionSecondary: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderRadius: 14,
    backgroundColor: '#0F1C2E',
  },
  optionIconBoxSecondary: {
    backgroundColor: '#1A73E820',
    marginRight: 16,
  },
  optionTitleSecondary: {
    color: '#FFFFFF',
  },
  optionSubtitleSecondary: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    color: '#A8B8CC',
    lineHeight: 20,
  },
  optionArrowTextSecondary: {
    color: '#1A73E8',
    fontSize: 18,
  },
  bottomSection: {
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  backButton: {
    alignItems: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: '#0F1C2E',
    borderWidth: 1,
    borderColor: '#1E3A5F',
  },
  backButtonText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 15,
    color: '#A8B8CC',
  },
});
