import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Pressable, Switch, ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BookOpen, FileSliders as Sliders, SquareCheck as CheckSquare, Square, Cpu } from 'lucide-react-native';
import { Colors } from '@/src/constants/colors';
import { Theme } from '@/src/constants/theme';
import { Config } from '@/src/constants/config';
import { AppHeader } from '@/src/components/common/AppHeader';
import { GradientButton } from '@/src/components/common/GradientButton';
import { useQuizStore } from '@/src/stores/quizStore';
import { generateQuiz } from '@/src/services/apiService';

export default function QuizConfigScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    sourceTitle, sourceText, sourceType, documentId, uploadId,
    setQuestions, setConfig, setGenerating, setQuizId, isGenerating,
  } = useQuizStore();

  const [numQuestions, setNumQuestions] = useState(10);
  const [selectedTypes, setSelectedTypes] = useState<string[]>(['Multiple Choice']);
  const [difficulty, setDifficulty] = useState('Medium');
  const [timerEnabled, setTimerEnabled] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(30);
  const [error, setError] = useState('');

  const toggleType = (type: string) => {
    if (selectedTypes.includes(type)) {
      if (selectedTypes.length === 1) return;
      setSelectedTypes(selectedTypes.filter((t) => t !== type));
    } else {
      setSelectedTypes([...selectedTypes, type]);
    }
  };

  const handleGenerate = async () => {
    if (!sourceText.trim()) {
      setError('No content found. Please go back and add content.');
      return;
    }
    if (selectedTypes.length === 0) {
      setError('Please select at least one question type.');
      return;
    }
    setError('');
    setGenerating(true);

    const config = {
      numQuestions,
      types: selectedTypes,
      difficulty,
      timePerQuestion: timerSeconds,
      timerEnabled,
      timerSeconds,
    };
    setConfig(config);

    try {
      const actualSourceId = documentId || uploadId;
      const actualSourceType = documentId ? 'library' : 'upload';

      const { quizId: generatedQuizId, questions } = await generateQuiz(
        actualSourceId || '',
        actualSourceType,
        numQuestions,
        selectedTypes,
        difficulty,
        timerSeconds
      );

      if (!questions || questions.length === 0) {
        throw new Error('No questions were generated');
      }

      setQuestions(questions);
      if (generatedQuizId) {
        setQuizId(generatedQuizId);
      }

      router.push('/quiz-success');
    } catch (e: any) {
      setError(e.message ?? 'Failed to generate quiz');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: Colors.background }}>
      <AppHeader title="Quiz Config" showBack />
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.sourceCard}>
          <View style={styles.sourceIconWrap}>
            <BookOpen color={Colors.primary} size={20} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.sourceLabel}>Source</Text>
            <Text style={styles.sourceTitle} numberOfLines={1}>{sourceTitle || 'My Content'}</Text>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Sliders color={Colors.accent} size={18} />
            <Text style={styles.cardTitle}>Number of Questions</Text>
          </View>
          <Text style={styles.numDisplay}>{numQuestions} Questions</Text>
          <View style={styles.stepRow}>
            {[5, 10, 15, 20, 25, 30].map((n) => (
              <Pressable
                key={n}
                style={[styles.stepBtn, n === numQuestions && styles.stepBtnActive]}
                onPress={() => setNumQuestions(n)}
              >
                <Text style={[styles.stepText, n === numQuestions && styles.stepTextActive]}>{n}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <CheckSquare color={Colors.highlight} size={18} />
            <Text style={styles.cardTitle}>Question Types</Text>
          </View>
          {Config.questionTypes.map((type) => {
            const selected = selectedTypes.includes(type);
            return (
              <Pressable
                key={type}
                style={[styles.typeRow, selected && styles.typeRowActive]}
                onPress={() => toggleType(type)}
              >
                {selected ? (
                  <CheckSquare color={Colors.accent} size={20} />
                ) : (
                  <Square color={Colors.textSecondary} size={20} />
                )}
                <Text style={[styles.typeText, selected && styles.typeTextActive]}>{type}</Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Cpu color={Colors.success} size={18} />
            <Text style={styles.cardTitle}>Difficulty</Text>
          </View>
          <View style={styles.diffRow}>
            {Config.difficulties.map((d) => (
              <Pressable
                key={d}
                style={[styles.diffBtn, d === difficulty && styles.diffBtnActive]}
                onPress={() => setDifficulty(d)}
              >
                <Text style={[styles.diffText, d === difficulty && styles.diffTextActive]}>{d}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.timerHeader}>
            <View style={styles.cardHeader}>
              <Sliders color={Colors.accent} size={18} />
              <Text style={styles.cardTitle}>Timer Per Question</Text>
            </View>
            <Switch
              value={timerEnabled}
              onValueChange={setTimerEnabled}
              trackColor={{ false: Colors.border, true: Colors.accent }}
              thumbColor={Colors.textPrimary}
            />
          </View>
          {timerEnabled && (
            <>
              <Text style={styles.timerVal}>{timerSeconds} seconds</Text>
              <View style={styles.stepRow}>
                {[15, 30, 45, 60, 90, 120].map((s) => (
                  <Pressable
                    key={s}
                    style={[styles.stepBtn, s === timerSeconds && styles.stepBtnActive]}
                    onPress={() => setTimerSeconds(s)}
                  >
                    <Text style={[styles.stepText, s === timerSeconds && styles.stepTextActive]}>{s}s</Text>
                  </Pressable>
                ))}
              </View>
            </>
          )}
        </View>

        {!!error && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <GradientButton
          title="Generate Quiz"
          onPress={handleGenerate}
          isLoading={isGenerating}
          disabled={isGenerating}
          style={styles.genBtn}
          size="lg"
        />

        {isGenerating && (
          <View style={styles.loadingOverlay}>
            <View style={styles.loadingCard}>
              <ActivityIndicator color={Colors.primary} size="large" />
              <Text style={styles.loadingTitle}>AI is generating your quiz...</Text>
              <Text style={styles.loadingSubtitle}>This may take a few seconds</Text>
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: Theme.spacing.md,
    gap: Theme.spacing.md,
  },
  sourceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: Theme.borderRadius.lg,
    padding: Theme.spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Theme.spacing.md,
  },
  sourceIconWrap: {
    width: 44,
    height: 44,
    borderRadius: Theme.borderRadius.sm,
    backgroundColor: Colors.primary + '22',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sourceLabel: {
    fontFamily: 'Inter_400Regular',
    fontSize: 11,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  sourceTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 15,
    color: Colors.textPrimary,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: Theme.borderRadius.lg,
    padding: Theme.spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Theme.spacing.sm,
    marginBottom: Theme.spacing.md,
  },
  cardTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 15,
    color: Colors.textPrimary,
  },
  numDisplay: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 28,
    color: Colors.accent,
    textAlign: 'center',
    marginBottom: Theme.spacing.md,
  },
  stepRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  stepBtn: {
    flex: 1,
    minWidth: 44,
    paddingVertical: 10,
    borderRadius: Theme.borderRadius.sm,
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  stepBtnActive: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  stepText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 13,
    color: Colors.textSecondary,
  },
  stepTextActive: {
    color: Colors.textPrimary,
  },
  typeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Theme.spacing.md,
    paddingVertical: 12,
    paddingHorizontal: Theme.spacing.sm,
    borderRadius: Theme.borderRadius.md,
    marginBottom: 4,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  typeRowActive: {
    backgroundColor: Colors.accent + '15',
    borderColor: Colors.accent + '44',
  },
  typeText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
    color: Colors.textSecondary,
  },
  typeTextActive: {
    color: Colors.textPrimary,
    fontFamily: 'Inter_600SemiBold',
  },
  diffRow: {
    flexDirection: 'row',
    gap: 8,
  },
  diffBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: Theme.borderRadius.md,
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  diffBtnActive: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  diffText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
    color: Colors.textSecondary,
  },
  diffTextActive: {
    color: Colors.textPrimary,
  },
  timerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Theme.spacing.sm,
  },
  timerVal: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 24,
    color: Colors.accent,
    textAlign: 'center',
    marginBottom: Theme.spacing.md,
  },
  errorBox: {
    backgroundColor: Colors.error + '22',
    borderRadius: Theme.borderRadius.sm,
    padding: Theme.spacing.sm,
    borderWidth: 1,
    borderColor: Colors.error + '44',
  },
  errorText: {
    color: Colors.error,
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
  },
  genBtn: {
    marginTop: Theme.spacing.sm,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: Colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Theme.borderRadius.lg,
  },
  loadingCard: {
    backgroundColor: Colors.card,
    borderRadius: Theme.borderRadius.xl,
    padding: Theme.spacing.xl,
    alignItems: 'center',
    gap: Theme.spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    margin: Theme.spacing.xl,
  },
  loadingTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 17,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  loadingSubtitle: {
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    color: Colors.textSecondary,
  },
});
