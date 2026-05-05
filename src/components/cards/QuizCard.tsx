import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Clock, Circle as HelpCircle, RotateCcw, Trash2 } from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { Theme } from '../../constants/theme';
import { QuizResult } from '../../types';

interface QuizCardProps {
  result: QuizResult;
  onRetake: () => void;
  onDelete: () => void;
}

export const QuizCard: React.FC<QuizCardProps> = ({ result, onRetake, onDelete }) => {
  const totalQuestions = result.totalQuestions ?? result.total_questions ?? 0;
  const timeTaken = result.timeTaken ?? result.time_taken ?? 0;
  const completedAt = result.completedAt ?? result.completed_at ?? new Date().toISOString();

  const percentage = totalQuestions > 0
    ? Math.round((result.score / totalQuestions) * 100)
    : 0;

  const scoreColor =
    percentage >= 70 ? Colors.success : percentage >= 40 ? Colors.accent : Colors.error;

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}m ${s}s`;
  };

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={styles.title} numberOfLines={1}>
            {result.quiz?.title ?? 'Quiz'}
          </Text>
          <View style={[styles.scoreBadge, { backgroundColor: scoreColor + '33' }]}>
            <Text style={[styles.scoreText, { color: scoreColor }]}>{percentage}%</Text>
          </View>
        </View>
        <Text style={styles.date}>{formatDate(completedAt)}</Text>
      </View>

      <View style={styles.stats}>
        <View style={styles.statItem}>
          <HelpCircle color={Colors.textSecondary} size={14} />
          <Text style={styles.statText}>{totalQuestions} questions</Text>
        </View>
        <View style={styles.statItem}>
          <Clock color={Colors.textSecondary} size={14} />
          <Text style={styles.statText}>{formatTime(timeTaken)}</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.correctText}>{result.score} correct</Text>
        </View>
      </View>

      <View style={styles.actions}>
        <Pressable style={styles.retakeBtn} onPress={onRetake}>
          <RotateCcw color={Colors.primary} size={14} />
          <Text style={styles.retakeText}>Retake</Text>
        </Pressable>
        <Pressable style={styles.deleteBtn} onPress={onDelete}>
          <Trash2 color={Colors.error} size={14} />
          <Text style={styles.deleteText}>Delete</Text>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: Theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Theme.spacing.md,
    marginBottom: Theme.spacing.sm,
  },
  header: {
    marginBottom: Theme.spacing.sm,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  title: {
    flex: 1,
    color: Colors.textPrimary,
    fontFamily: 'Poppins_700Bold',
    fontSize: 14,
    marginRight: Theme.spacing.sm,
  },
  scoreBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Theme.borderRadius.full,
  },
  scoreText: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 13,
  },
  date: {
    color: Colors.textSecondary,
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
  },
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Theme.spacing.md,
    marginBottom: Theme.spacing.md,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statText: {
    color: Colors.textSecondary,
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
  },
  correctText: {
    color: Colors.success,
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
  },
  actions: {
    flexDirection: 'row',
    gap: Theme.spacing.sm,
  },
  retakeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: Theme.borderRadius.md,
    borderWidth: 1.5,
    borderColor: Colors.primary,
  },
  retakeText: {
    color: Colors.primary,
    fontFamily: 'Poppins_700Bold',
    fontSize: 13,
  },
  deleteBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: Theme.borderRadius.md,
    borderWidth: 1.5,
    borderColor: Colors.error,
  },
  deleteText: {
    color: Colors.error,
    fontFamily: 'Poppins_700Bold',
    fontSize: 13,
  },
});
