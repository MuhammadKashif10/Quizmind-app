import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, Pressable, RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ListChecks } from 'lucide-react-native';
import { Colors } from '@/src/constants/colors';
import { Theme } from '@/src/constants/theme';
import { QuizCard } from '@/src/components/cards/QuizCard';
import { EmptyState } from '@/src/components/common/EmptyState';
import { ListItemShimmer } from '@/src/components/common/LoadingShimmer';
import { useAuthStore } from '@/src/stores/authStore';
import { useQuizStore } from '@/src/stores/quizStore';
import { QuizResult } from '@/src/types';
import { getMyResults, deleteQuiz } from '@/src/services/apiService';

export default function MyQuizzesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuthStore();
  const { setQuestions, setConfig, setSource, setQuizId } = useQuizStore();

  const [results, setResults] = useState<QuizResult[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [sortBy, setSortBy] = useState<'latest' | 'best' | 'worst'>('latest');

  const loadResults = useCallback(async () => {
    if (!user) { setIsLoading(false); return; }
    try {
      const { results: data } = await getMyResults();
      setResults(data);
    } catch (e) {
      console.warn('Failed to load results', e);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => { loadResults(); }, []);

  const sortedResults = [...results].sort((a, b) => {
    if (sortBy === 'best') return (b.score / b.totalQuestions) - (a.score / a.totalQuestions);
    if (sortBy === 'worst') return (a.score / a.totalQuestions) - (b.score / a.totalQuestions);
    return new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime();
  });

  const handleRetake = (result: QuizResult) => {
    if (!result.quiz) return;
    setQuestions(result.quiz.questions);
    setConfig(result.quiz.config);
    setSource(result.quiz.title, '', result.quiz.sourceType as any, result.quiz.sourceId);
    setQuizId(result.quizId as string);
    router.push('/quiz-play');
  };

  const handleDelete = async (result: QuizResult) => {
    try {
      await deleteQuiz(result.quizId as string);
      setResults(results.filter((r) => r._id !== result._id));
    } catch (e) {
      console.warn('Failed to delete', e);
    }
  };

  const sortOptions = [
    { key: 'latest', label: 'Latest' },
    { key: 'best', label: 'Best Score' },
    { key: 'worst', label: 'Worst Score' },
  ] as const;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.title}>My Quizzes</Text>
        <View style={styles.sortRow}>
          {sortOptions.map((opt) => (
            <Pressable
              key={opt.key}
              style={[styles.sortBtn, sortBy === opt.key && styles.sortBtnActive]}
              onPress={() => setSortBy(opt.key)}
            >
              <Text style={[styles.sortText, sortBy === opt.key && styles.sortTextActive]}>
                {opt.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {isLoading ? (
        <View style={styles.listPad}>
          {[1, 2, 3].map((i) => <ListItemShimmer key={i} />)}
        </View>
      ) : sortedResults.length === 0 ? (
        <EmptyState
          icon={<ListChecks color={Colors.textSecondary} size={36} />}
          title="No Quizzes Yet"
          subtitle="Complete a quiz to see your history here"
          actionLabel="Browse Library"
          onAction={() => router.push('/(tabs)/library')}
        />
      ) : (
        <FlatList
          data={sortedResults}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.listPad}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => { setRefreshing(true); loadResults(); }}
              tintColor={Colors.accent}
            />
          }
          renderItem={({ item }) => (
            <QuizCard
              result={item}
              onRetake={() => handleRetake(item)}
              onDelete={() => handleDelete(item)}
            />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingHorizontal: Theme.spacing.md,
    paddingTop: Theme.spacing.md,
    paddingBottom: Theme.spacing.sm,
  },
  title: {
    fontFamily: 'Poppins_700Bold',
    fontSize: Theme.fontSize.xxl,
    color: Colors.textPrimary,
    marginBottom: Theme.spacing.sm,
  },
  sortRow: {
    flexDirection: 'row',
    gap: 8,
  },
  sortBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: Theme.borderRadius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sortBtnActive: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  sortText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    color: Colors.textSecondary,
  },
  sortTextActive: {
    color: Colors.textPrimary,
    fontFamily: 'Inter_600SemiBold',
  },
  listPad: {
    padding: Theme.spacing.md,
    paddingBottom: 80,
  },
});
