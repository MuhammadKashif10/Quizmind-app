import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, Pressable, ScrollView, TextInput,
  KeyboardAvoidingView, Platform, Animated,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Check, X, ChevronRight, Lightbulb, Clock } from 'lucide-react-native';
import { Colors } from '@/src/constants/colors';
import { Theme } from '@/src/constants/theme';
import { useQuizStore } from '@/src/stores/quizStore';
import type { Question } from '@/src/types';

export default function QuizPlayScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    questions, currentIndex, score, config,
    answerQuestion, nextQuestion, sourceTitle,
  } = useQuizStore();

  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [fillAnswer, setFillAnswer] = useState('');
  const [answered, setAnswered] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const timerEnabled = Boolean(config.timerEnabled);
  const timerSeconds = config.timerSeconds ?? config.timePerQuestion;
  const [timeLeft, setTimeLeft] = useState(timerSeconds);
  const [questionStartTime, setQuestionStartTime] = useState(Date.now());
  const slideAnim = useRef(new Animated.Value(0)).current;
  const timerInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  const question = questions[currentIndex];
  const isLast = currentIndex === questions.length - 1;
  const progress = questions.length > 0 ? (currentIndex + 1) / questions.length : 0;

  useEffect(() => {
    if (!question) {
      router.replace('/quiz-results');
      return;
    }

    setSelectedAnswer(null);
    setFillAnswer('');
    setAnswered(false);
    setShowHint(false);
    setTimeLeft(timerSeconds);
    setQuestionStartTime(Date.now());

    Animated.spring(slideAnim, {
      toValue: 1,
      useNativeDriver: true,
      tension: 100,
      friction: 8,
    }).start();

    if (timerEnabled) {
      timerInterval.current = setInterval(() => {
        setTimeLeft((t: number) => {
          if (t <= 1) {
            clearInterval(timerInterval.current!);
            if (!answered) handleAutoTimeout();
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerInterval.current) clearInterval(timerInterval.current);
    };
  }, [answered, currentIndex, router, slideAnim, timerEnabled, timerSeconds]);

  const handleAutoTimeout = () => {
    const timeTaken = Math.floor((Date.now() - questionStartTime) / 1000);
    answerQuestion('__timeout__', timeTaken);
    setAnswered(true);
    setSelectedAnswer('__timeout__');
  };

  const handleAnswer = (answer: string) => {
    if (answered) return;
    clearInterval(timerInterval.current!);
    const timeTaken = Math.floor((Date.now() - questionStartTime) / 1000);
    setSelectedAnswer(answer);
    answerQuestion(answer, timeTaken);
    setAnswered(true);
  };

  const handleFillSubmit = () => {
    if (!fillAnswer.trim()) return;
    handleAnswer(fillAnswer.trim());
  };

  const handleNext = () => {
    slideAnim.setValue(0);
    if (isLast) {
      router.replace('/quiz-results');
    } else {
      nextQuestion();
    }
  };

  if (!question) return null;

  const getOptionStyle = (option: string) => {
    if (!answered) {
      return [styles.option, selectedAnswer === option && styles.optionSelected];
    }
    if (option === question.correct_answer) return [styles.option, styles.optionCorrect];
    if (option === selectedAnswer && option !== question.correct_answer) return [styles.option, styles.optionWrong];
    return [styles.option, styles.optionDisabled];
  };

  const getOptionTextStyle = (option: string) => {
    if (!answered) return [styles.optionText];
    if (option === question.correct_answer) return [styles.optionText, styles.optionTextCorrect];
    if (option === selectedAnswer && option !== question.correct_answer) return [styles.optionText, styles.optionTextWrong];
    return [styles.optionText, styles.optionTextDisabled];
  };

  const timerColor = timeLeft <= 10 ? Colors.error : timeLeft <= 20 ? Colors.warning : Colors.accent;
  const timerPercent = timerEnabled ? timeLeft / timerSeconds : 1;
  void timerPercent;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: Colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.topBar}>
          <View style={styles.progressWrap}>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
            </View>
            <Text style={styles.progressText}>Q {currentIndex + 1}/{questions.length}</Text>
          </View>
          <View style={styles.topRight}>
            {timerEnabled && (
              <View style={[styles.timerBadge, { borderColor: timerColor }]}>
                <Clock color={timerColor} size={14} />
                <Text style={[styles.timerText, { color: timerColor }]}>{timeLeft}s</Text>
              </View>
            )}
            <View style={styles.scoreBadge}>
              <Text style={styles.scoreText}>{score} pts</Text>
            </View>
          </View>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 80 }]}
          keyboardShouldPersistTaps="handled"
        >
          <Animated.View
            style={[styles.questionCard, {
              opacity: slideAnim,
              transform: [{ translateY: slideAnim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }],
            }]}
          >
            <View style={styles.qBadge}>
              <Text style={styles.qBadgeText}>
                {question.type === 'mcq' ? 'Multiple Choice' : question.type === 'true_false' ? 'True / False' : 'Fill in the Blank'}
              </Text>
            </View>
            <Text style={styles.questionText}>{question.question}</Text>
            {showHint && question.hint && (
              <View style={styles.hintBox}>
                <Lightbulb color={Colors.warning} size={14} />
                <Text style={styles.hintText}>{question.hint}</Text>
              </View>
            )}
          </Animated.View>

          {question.type === 'mcq' && (
            <View style={styles.optionsWrap}>
              {question.options?.map((option, i) => (
                <Pressable
                  key={i}
                  style={getOptionStyle(option)}
                  onPress={() => handleAnswer(option)}
                  disabled={answered}
                >
                  <View style={styles.optionLetter}>
                    <Text style={styles.optionLetterText}>{String.fromCharCode(65 + i)}</Text>
                  </View>
                  <Text style={getOptionTextStyle(option)}>{option}</Text>
                  {answered && option === question.correct_answer && (
                    <Check color={Colors.success} size={18} />
                  )}
                  {answered && option === selectedAnswer && option !== question.correct_answer && (
                    <X color={Colors.error} size={18} />
                  )}
                </Pressable>
              ))}
            </View>
          )}

          {question.type === 'true_false' && (
            <View style={styles.tfWrap}>
              {['True', 'False'].map((option) => (
                <Pressable
                  key={option}
                  style={[
                    styles.tfBtn,
                    answered && option === question.correct_answer && styles.tfCorrect,
                    answered && option === selectedAnswer && option !== question.correct_answer && styles.tfWrong,
                    !answered && selectedAnswer === option && styles.tfSelected,
                  ]}
                  onPress={() => handleAnswer(option)}
                  disabled={answered}
                >
                  <Text style={[
                    styles.tfText,
                    answered && option === question.correct_answer && styles.tfTextCorrect,
                    answered && option === selectedAnswer && option !== question.correct_answer && styles.tfTextWrong,
                  ]}>
                    {option}
                  </Text>
                </Pressable>
              ))}
            </View>
          )}

          {question.type === 'fill_blank' && (
            <View style={styles.fillWrap}>
              <TextInput
                style={[styles.fillInput, answered && styles.fillInputAnswered]}
                placeholder="Type your answer..."
                placeholderTextColor={Colors.textSecondary}
                value={fillAnswer}
                onChangeText={setFillAnswer}
                editable={!answered}
                returnKeyType="done"
                onSubmitEditing={handleFillSubmit}
              />
              {!answered && (
                <Pressable
                  style={[styles.submitBtn, !fillAnswer.trim() && styles.submitBtnDisabled]}
                  onPress={handleFillSubmit}
                  disabled={!fillAnswer.trim()}
                >
                  <Text style={styles.submitBtnText}>Submit</Text>
                </Pressable>
              )}
              {answered && (
                <View style={styles.correctAnswerRow}>
                  <Text style={styles.correctAnswerLabel}>Correct: </Text>
                  <Text style={styles.correctAnswerVal}>{question.correct_answer}</Text>
                </View>
              )}
            </View>
          )}

          {answered && (
            <View style={styles.explanationCard}>
              <Text style={styles.explanationTitle}>
                {selectedAnswer === question.correct_answer ? '✓ Correct!' : '✗ Incorrect'}
              </Text>
              <Text style={styles.explanationText}>{question.explanation}</Text>
            </View>
          )}
        </ScrollView>

        <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 12 }]}>
          {!answered && !showHint && question.hint && (
            <Pressable style={styles.hintBtn} onPress={() => setShowHint(true)}>
              <Lightbulb color={Colors.warning} size={16} />
              <Text style={styles.hintBtnText}>Hint</Text>
            </Pressable>
          )}
          {answered && (
            <Pressable style={styles.nextBtn} onPress={handleNext}>
              <Text style={styles.nextBtnText}>{isLast ? 'See Results' : 'Next Question'}</Text>
              <ChevronRight color={Colors.textPrimary} size={20} />
            </Pressable>
          )}
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  topBar: {
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: Theme.spacing.sm,
    gap: Theme.spacing.sm,
  },
  progressWrap: {
    gap: 6,
  },
  progressTrack: {
    height: 6,
    backgroundColor: Colors.surface,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.accent,
    borderRadius: 3,
  },
  progressText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    color: Colors.textSecondary,
  },
  topRight: {
    flexDirection: 'row',
    gap: Theme.spacing.sm,
    justifyContent: 'flex-end',
  },
  timerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Theme.borderRadius.full,
    borderWidth: 1.5,
    backgroundColor: Colors.surface,
  },
  timerText: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 13,
  },
  scoreBadge: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: Theme.borderRadius.full,
    backgroundColor: Colors.accent + '22',
    borderWidth: 1,
    borderColor: Colors.accent,
  },
  scoreText: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 13,
    color: Colors.accent,
  },
  scrollContent: {
    paddingHorizontal: Theme.spacing.md,
    paddingTop: Theme.spacing.sm,
  },
  questionCard: {
    backgroundColor: Colors.card,
    borderRadius: Theme.borderRadius.xl,
    padding: Theme.spacing.lg,
    marginBottom: Theme.spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  qBadge: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.primary + '22',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: Theme.borderRadius.full,
    marginBottom: Theme.spacing.md,
  },
  qBadgeText: {
    color: Colors.primary,
    fontFamily: 'Inter_600SemiBold',
    fontSize: 11,
  },
  questionText: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 17,
    color: Colors.textPrimary,
    lineHeight: 26,
  },
  hintBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginTop: Theme.spacing.md,
    backgroundColor: Colors.warning + '15',
    padding: Theme.spacing.sm,
    borderRadius: Theme.borderRadius.sm,
    borderWidth: 1,
    borderColor: Colors.warning + '44',
  },
  hintText: {
    flex: 1,
    color: Colors.warning,
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    fontStyle: 'italic',
  },
  optionsWrap: {
    gap: Theme.spacing.sm,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: Theme.borderRadius.lg,
    padding: Theme.spacing.md,
    borderWidth: 1.5,
    borderColor: Colors.border,
    gap: Theme.spacing.md,
  },
  optionSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary + '15',
  },
  optionCorrect: {
    borderColor: Colors.success,
    backgroundColor: Colors.success + '15',
  },
  optionWrong: {
    borderColor: Colors.error,
    backgroundColor: Colors.error + '15',
  },
  optionDisabled: {
    opacity: 0.5,
  },
  optionLetter: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionLetterText: {
    color: Colors.textSecondary,
    fontFamily: 'Poppins_700Bold',
    fontSize: 13,
  },
  optionText: {
    flex: 1,
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
    color: Colors.textPrimary,
    lineHeight: 21,
  },
  optionTextCorrect: {
    color: Colors.success,
    fontFamily: 'Inter_600SemiBold',
  },
  optionTextWrong: {
    color: Colors.error,
  },
  optionTextDisabled: {
    color: Colors.textSecondary,
  },
  tfWrap: {
    flexDirection: 'row',
    gap: Theme.spacing.md,
  },
  tfBtn: {
    flex: 1,
    paddingVertical: 20,
    borderRadius: Theme.borderRadius.lg,
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  tfSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary + '15',
  },
  tfCorrect: {
    borderColor: Colors.success,
    backgroundColor: Colors.success + '15',
  },
  tfWrong: {
    borderColor: Colors.error,
    backgroundColor: Colors.error + '15',
  },
  tfText: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 18,
    color: Colors.textPrimary,
  },
  tfTextCorrect: {
    color: Colors.success,
  },
  tfTextWrong: {
    color: Colors.error,
  },
  fillWrap: {
    gap: Theme.spacing.sm,
  },
  fillInput: {
    backgroundColor: Colors.card,
    borderRadius: Theme.borderRadius.md,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    padding: Theme.spacing.md,
    color: Colors.textPrimary,
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
  },
  fillInputAnswered: {
    borderColor: Colors.border,
    opacity: 0.7,
  },
  submitBtn: {
    backgroundColor: Colors.accent,
    borderRadius: Theme.borderRadius.md,
    paddingVertical: 14,
    alignItems: 'center',
  },
  submitBtnDisabled: {
    opacity: 0.4,
  },
  submitBtnText: {
    color: Colors.textPrimary,
    fontFamily: 'Poppins_700Bold',
    fontSize: 15,
  },
  correctAnswerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  correctAnswerLabel: {
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    color: Colors.textSecondary,
  },
  correctAnswerVal: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
    color: Colors.success,
  },
  explanationCard: {
    marginTop: Theme.spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: Theme.borderRadius.lg,
    padding: Theme.spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  explanationTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 15,
    color: Colors.textPrimary,
    marginBottom: 8,
  },
  explanationText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
  bottomBar: {
    paddingHorizontal: Theme.spacing.md,
    paddingTop: Theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    backgroundColor: Colors.background,
  },
  hintBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: Theme.borderRadius.md,
    borderWidth: 1.5,
    borderColor: Colors.warning,
  },
  hintBtnText: {
    color: Colors.warning,
    fontFamily: 'Poppins_700Bold',
    fontSize: 15,
  },
  nextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: Theme.borderRadius.md,
    backgroundColor: Colors.accent,
  },
  nextBtnText: {
    color: Colors.textPrimary,
    fontFamily: 'Poppins_700Bold',
    fontSize: 16,
  },
});
