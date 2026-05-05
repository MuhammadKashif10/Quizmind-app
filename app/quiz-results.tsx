import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Animated,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Check, X, ChevronDown, ChevronUp, Download } from 'lucide-react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { LinearGradient } from 'expo-linear-gradient';

import { Colors } from '@/src/constants/colors';
import { Theme } from '@/src/constants/theme';
import { GradientButton } from '@/src/components/common/GradientButton';
import { useQuizStore } from '@/src/stores/quizStore';
import { useAuthStore } from '@/src/stores/authStore';
import { saveQuizResult } from '@/src/services/apiService';
import { Question } from '@/src/types';

export default function QuizResultsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { questions, score, answers, quizId, sourceTitle, config, resetQuiz, setQuestions } =
    useQuizStore();
  const { user } = useAuthStore();
  const [showReview, setShowReview] = useState(false);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const scoreAnim = useRef(new Animated.Value(0)).current;

  const total = questions.length;
  const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
  const wrong = answers.filter((a) => !a.is_correct).length;
  const totalTime = answers.reduce((sum, a) => sum + a.time_taken, 0);

  const scoreColor =
    percentage >= 70 ? Colors.success : percentage >= 40 ? Colors.accent : Colors.error;

  const grade =
    percentage >= 90
      ? '🏆 Excellent!'
      : percentage >= 70
        ? '⭐ Great Job!'
        : percentage >= 40
          ? '👍 Good Try!'
          : '💪 Keep Practicing!';

  useEffect(() => {
    Animated.timing(scoreAnim, {
      toValue: percentage,
      duration: 1200,
      useNativeDriver: false,
    }).start();

    if (user && quizId) {
      (async () => {
        try {
          await saveQuizResult(quizId as string, score, total, totalTime, answers as object[]);
        } catch (e) {
          console.warn('Failed to save result', e);
        }
      })();
    }
  }, []);

  const handleTryAgain = () => {
    setQuestions([...questions]);
    router.replace('/quiz-play');
  };

  const handleNewQuiz = () => {
    resetQuiz();
    router.replace('/(tabs)/home');
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return m > 0 ? `${m}m ${s}s` : `${s}s`;
  };

  const buildQuizHTML = (questions: Question[], results: any, title: string): string => {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          
          body {
            font-family: 'Helvetica Neue', Arial, sans-serif;
            color: #1a1a1a;
            background: white;
            padding: 40px;
          }
  
          .header {
            text-align: center;
            padding-bottom: 24px;
            border-bottom: 3px solid #1A73E8;
            margin-bottom: 32px;
          }
          .app-name {
            font-size: 13px;
            color: #1A73E8;
            font-weight: 700;
            letter-spacing: 2px;
            text-transform: uppercase;
            margin-bottom: 8px;
          }
          .quiz-title {
            font-size: 26px;
            font-weight: 800;
            color: #0D1B2A;
            margin-bottom: 12px;
          }
          .meta-row {
            display: flex;
            justify-content: center;
            gap: 24px;
            font-size: 13px;
            color: #666;
          }
          .meta-badge {
            background: #f0f4ff;
            padding: 4px 12px;
            border-radius: 20px;
            color: #1A73E8;
            font-weight: 600;
          }
  
          .results-summary {
            background: linear-gradient(135deg, #0D1B2A, #1a3a5c);
            color: white;
            border-radius: 16px;
            padding: 24px;
            margin-bottom: 32px;
            display: flex;
            justify-content: space-around;
            text-align: center;
          }
          .stat-item .value {
            font-size: 28px;
            font-weight: 800;
            color: #FF6B00;
          }
          .stat-item .label {
            font-size: 12px;
            color: #A8B8CC;
            margin-top: 4px;
          }
  
          .section-title {
            font-size: 18px;
            font-weight: 700;
            color: #0D1B2A;
            margin-bottom: 16px;
            padding-bottom: 8px;
            border-bottom: 2px solid #f0f0f0;
          }
  
          .question-card {
            border: 1px solid #e8ecf0;
            border-radius: 12px;
            padding: 20px;
            margin-bottom: 16px;
            page-break-inside: avoid;
          }
          .question-card:nth-child(odd) {
            background: #fafbff;
          }
  
          .question-header {
            display: flex;
            align-items: flex-start;
            gap: 12px;
            margin-bottom: 16px;
          }
          .q-number {
            background: #1A73E8;
            color: white;
            width: 28px;
            height: 28px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 13px;
            font-weight: 700;
            flex-shrink: 0;
          }
          .q-text {
            font-size: 15px;
            font-weight: 600;
            color: #1a1a1a;
            line-height: 1.5;
          }
  
          .options-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 8px;
            margin-bottom: 12px;
          }
          .option {
            padding: 10px 14px;
            border-radius: 8px;
            border: 1px solid #e0e0e0;
            font-size: 13px;
            display: flex;
            align-items: center;
            gap: 8px;
          }
          .option-letter {
            font-weight: 700;
            color: #1A73E8;
            width: 18px;
          }
          .option.correct {
            background: #e8f8ee;
            border-color: #00C853;
            color: #006428;
          }
          .option.correct .option-letter {
            color: #00C853;
          }
          .correct-mark {
            margin-left: auto;
            color: #00C853;
            font-weight: 700;
          }
  
          .tf-options {
            display: flex;
            gap: 12px;
            margin-bottom: 12px;
          }
          .tf-option {
            flex: 1;
            padding: 10px;
            border-radius: 8px;
            border: 1px solid #e0e0e0;
            text-align: center;
            font-weight: 600;
            font-size: 14px;
          }
          .tf-option.correct {
            background: #e8f8ee;
            border-color: #00C853;
            color: #006428;
          }
  
          .fill-answer {
            background: #e8f8ee;
            border: 1px solid #00C853;
            border-radius: 8px;
            padding: 10px 14px;
            color: #006428;
            font-weight: 600;
            margin-bottom: 12px;
          }
  
          .explanation {
            background: #eff4ff;
            border-left: 3px solid #1A73E8;
            border-radius: 0 8px 8px 0;
            padding: 10px 14px;
            font-size: 13px;
            color: #444;
            line-height: 1.5;
          }
          .explanation-icon {
            font-weight: 700;
            color: #1A73E8;
            margin-right: 6px;
          }
  
          .answer-key {
            margin-top: 32px;
            padding: 24px;
            background: #f8f9ff;
            border-radius: 12px;
            border: 1px solid #e0e8ff;
            page-break-before: always;
          }
          .answer-key-grid {
            display: grid;
            grid-template-columns: repeat(5, 1fr);
            gap: 8px;
            margin-top: 16px;
          }
          .answer-key-item {
            background: white;
            border: 1px solid #e0e0e0;
            border-radius: 8px;
            padding: 8px;
            text-align: center;
            font-size: 13px;
          }
          .answer-key-item .num {
            color: #1A73E8;
            font-weight: 700;
          }
          .answer-key-item .ans {
            color: #00C853;
            font-weight: 600;
            margin-top: 2px;
          }
  
          .footer {
            text-align: center;
            margin-top: 32px;
            padding-top: 16px;
            border-top: 1px solid #e0e0e0;
            font-size: 11px;
            color: #999;
          }
  
          @media print {
            .question-card { page-break-inside: avoid; }
            .answer-key { page-break-before: always; }
          }
        </style>
      </head>
      <body>
  
        <div class="header">
          <div class="app-name">⚡ QuizMind AI</div>
          <div class="quiz-title">${title}</div>
          <div class="meta-row">
            <span class="meta-badge">
              📅 ${new Date().toLocaleDateString()}
            </span>
            <span class="meta-badge">
              ❓ ${questions.length} Questions
            </span>
            <span class="meta-badge">
              🎯 ${results.difficulty || 'Mixed'}
            </span>
          </div>
        </div>
  
        <div class="results-summary">
          <div class="stat-item">
            <div class="value">${results.score}%</div>
            <div class="label">Score</div>
          </div>
          <div class="stat-item">
            <div class="value">${results.correctAnswers}</div>
            <div class="label">Correct</div>
          </div>
          <div class="stat-item">
            <div class="value">${results.wrongAnswers}</div>
            <div class="label">Wrong</div>
          </div>
          <div class="stat-item">
            <div class="value">${results.timeTaken}s</div>
            <div class="label">Time</div>
          </div>
        </div>
  
        <div class="section-title">📝 Questions & Answers</div>
  
        ${questions
          .map(
            (q, i) => `
          <div class="question-card">
            <div class="question-header">
              <div class="q-number">${i + 1}</div>
              <div class="q-text">${q.question}</div>
            </div>
  
            ${
              q.type === 'mcq'
                ? `
              <div class="options-grid">
                ${q.options
                  ?.map(
                    (opt, j) => `
                  <div class="option ${opt === q.correct_answer ? 'correct' : ''}">
                    <span class="option-letter">
                      ${['A', 'B', 'C', 'D'][j]})
                    </span>
                    ${opt}
                    ${opt === q.correct_answer ? '<span class="correct-mark">✓</span>' : ''}
                  </div>
                `
                  )
                  .join('')}
              </div>
            `
                : ''
            }
  
            ${
              q.type === 'true_false'
                ? `
              <div class="tf-options">
                <div class="tf-option ${q.correct_answer === 'True' ? 'correct' : ''}">
                  ✓ True
                </div>
                <div class="tf-option ${q.correct_answer === 'False' ? 'correct' : ''}">
                  ✗ False
                </div>
              </div>
            `
                : ''
            }
  
            ${
              q.type === 'fill_blank'
                ? `
              <div class="fill-answer">
                ✓ Answer: ${q.correct_answer}
              </div>
            `
                : ''
            }
  
            <div class="explanation">
              <span class="explanation-icon">💡</span>
              ${q.explanation}
            </div>
          </div>
        `
          )
          .join('')}
  
        <div class="answer-key">
          <div class="section-title">🔑 Answer Key</div>
          <div class="answer-key-grid">
            ${questions
              .map(
                (q, i) => `
              <div class="answer-key-item">
                <div class="num">Q${i + 1}</div>
                <div class="ans">
                  ${
                    q.type === 'mcq'
                      ? ['A', 'B', 'C', 'D'][q.options?.indexOf(q.correct_answer) ?? 0]
                      : q.correct_answer
                  }
                </div>
              </div>
            `
              )
              .join('')}
          </div>
        </div>
  
        <div class="footer">
          Generated by QuizMind AI •
          ${new Date().toLocaleDateString()} •
          All rights reserved
        </div>
  
      </body>
      </html>
    `;
  };

  const generateAndDownloadPDF = async () => {
    setIsGeneratingPDF(true);
    try {
      const resultsSummary = {
        score: percentage,
        correctAnswers: score,
        wrongAnswers: wrong,
        timeTaken: totalTime,
        difficulty: config.difficulty,
      };

      const html = buildQuizHTML(questions, resultsSummary, sourceTitle || 'Quiz Results');

      const { uri } = await Print.printToFileAsync({
        html,
        base64: false,
      });

      await Sharing.shareAsync(uri, {
        mimeType: 'application/pdf',
        dialogTitle: 'Save Quiz PDF',
        UTI: 'com.adobe.pdf',
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to generate PDF. Try again.');
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}
      >
        <Text style={styles.header}>Quiz Complete!</Text>

        <View style={styles.scoreCircleWrap}>
          <View style={[styles.scoreCircle, { borderColor: scoreColor }]}>
            <Animated.Text style={[styles.scoreNum, { color: scoreColor }]}>
              {percentage}%
            </Animated.Text>
            <Text style={styles.scoreLabel}>
              {score}/{total}
            </Text>
          </View>
        </View>

        <Text style={styles.grade}>{grade}</Text>
        <Text style={styles.quizTitle}>{sourceTitle || 'Quiz'}</Text>

        <View style={styles.statsGrid}>
          <View style={styles.statBox}>
            <Check color={Colors.success} size={20} />
            <Text style={[styles.statVal, { color: Colors.success }]}>{score}</Text>
            <Text style={styles.statLbl}>Correct</Text>
          </View>
          <View style={styles.statBox}>
            <X color={Colors.error} size={20} />
            <Text style={[styles.statVal, { color: Colors.error }]}>{wrong}</Text>
            <Text style={styles.statLbl}>Wrong</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={[styles.statVal, { color: Colors.highlight }]}>{config.difficulty}</Text>
            <Text style={styles.statLbl}>Difficulty</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={[styles.statVal, { color: Colors.accent }]}>{formatTime(totalTime)}</Text>
            <Text style={styles.statLbl}>Total Time</Text>
          </View>
        </View>

        <GradientButton
          title="Try Again"
          onPress={handleTryAgain}
          style={styles.actionBtn}
          size="lg"
        />

        <GradientButton
          title="New Quiz"
          onPress={handleNewQuiz}
          variant="outline"
          style={styles.actionBtn}
          size="lg"
        />

        <Pressable onPress={generateAndDownloadPDF} disabled={isGeneratingPDF}>
          <LinearGradient
            colors={['#1A73E8', '#FF6B00']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.downloadBtn}
          >
            {isGeneratingPDF ? (
              <ActivityIndicator color="white" />
            ) : (
              <Download color="white" size={20} />
            )}
            <Text style={styles.downloadBtnText}>
              {isGeneratingPDF ? 'Generating PDF...' : 'Download Quiz PDF'}
            </Text>
          </LinearGradient>
        </Pressable>

        <Pressable style={styles.reviewToggle} onPress={() => setShowReview(!showReview)}>
          <Text style={styles.reviewToggleText}>Review Answers</Text>
          {showReview ? (
            <ChevronUp color={Colors.textSecondary} size={18} />
          ) : (
            <ChevronDown color={Colors.textSecondary} size={18} />
          )}
        </Pressable>

        {showReview &&
          questions.map((q, i) => {
            const answer = answers.find((a) => a.question_id === q.id);
            const isCorrect = answer?.is_correct;
            return (
              <View
                key={q.id}
                style={[styles.reviewCard, isCorrect ? styles.reviewCorrect : styles.reviewWrong]}
              >
                <View style={styles.reviewHeader}>
                  <Text style={styles.reviewNum}>Q{i + 1}</Text>
                  {isCorrect ? (
                    <Check color={Colors.success} size={16} />
                  ) : (
                    <X color={Colors.error} size={16} />
                  )}
                </View>
                <Text style={styles.reviewQ}>{q.question}</Text>
                <Text style={styles.reviewAnswerLabel}>Your answer:</Text>
                <Text
                  style={[styles.reviewAnswerVal, { color: isCorrect ? Colors.success : Colors.error }]}
                >
                  {answer?.user_answer || '(No answer)'}
                </Text>
                {!isCorrect && (
                  <>
                    <Text style={styles.reviewAnswerLabel}>Correct answer:</Text>
                    <Text style={[styles.reviewAnswerVal, { color: Colors.success }]}>
                      {q.correct_answer}
                    </Text>
                  </>
                )}
                <Text style={styles.reviewExplanation}>{q.explanation}</Text>
              </View>
            );
          })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingHorizontal: Theme.spacing.md,
  },
  header: {
    fontFamily: 'Poppins_700Bold',
    fontSize: Theme.fontSize.xxl,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginTop: Theme.spacing.lg,
    marginBottom: Theme.spacing.md,
  },
  scoreCircleWrap: {
    alignItems: 'center',
    marginBottom: Theme.spacing.lg,
  },
  scoreCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 6,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.card,
  },
  scoreNum: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 36,
  },
  scoreLabel: {
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  grade: {
    fontFamily: 'Poppins_700Bold',
    fontSize: Theme.fontSize.xxl,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: 8,
  },
  quizTitle: {
    fontFamily: 'Inter_400Regular',
    fontSize: Theme.fontSize.md,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Theme.spacing.lg,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Theme.spacing.sm,
    marginBottom: Theme.spacing.lg,
  },
  statBox: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: Colors.card,
    borderRadius: Theme.borderRadius.lg,
    padding: Theme.spacing.md,
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statVal: {
    fontFamily: 'Poppins_700Bold',
    fontSize: Theme.fontSize.xl,
  },
  statLbl: {
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    color: Colors.textSecondary,
  },
  actionBtn: {
    marginBottom: Theme.spacing.sm,
  },
  downloadBtn: {
    height: 56,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: Theme.spacing.sm,
  },
  downloadBtnText: {
    color: 'white',
    fontFamily: 'Poppins_700Bold',
    fontSize: 16,
  },
  reviewToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    marginVertical: Theme.spacing.sm,
    backgroundColor: Colors.surface,
    borderRadius: Theme.borderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  reviewToggleText: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 15,
    color: Colors.textSecondary,
  },
  reviewCard: {
    backgroundColor: Colors.card,
    borderRadius: Theme.borderRadius.lg,
    padding: Theme.spacing.md,
    marginBottom: Theme.spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  reviewCorrect: {
    borderColor: Colors.success + '44',
  },
  reviewWrong: {
    borderColor: Colors.error + '44',
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  reviewNum: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 13,
    color: Colors.textSecondary,
  },
  reviewQ: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 14,
    color: Colors.textPrimary,
    lineHeight: 20,
    marginBottom: 8,
  },
  reviewAnswerLabel: {
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    color: Colors.textSecondary,
  },
  reviewAnswerVal: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
    marginBottom: 4,
  },
  reviewExplanation: {
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    color: Colors.textSecondary,
    fontStyle: 'italic',
    marginTop: 4,
    lineHeight: 18,
  },
});
