import React, { useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, RefreshControl,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TrendingUp, Target, Award, Zap } from 'lucide-react-native';
import { Colors } from '@/src/constants/colors';
import { Theme } from '@/src/constants/theme';
import { useAuthStore } from '@/src/stores/authStore';
import { useProgressStore } from '@/src/stores/progressStore';
import { getMyResults } from '@/src/services/apiService';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function ProgressScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useAuthStore();
  const { results, stats, isLoading, setResults, setLoading } = useProgressStore();

  const loadData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { results: data } = await getMyResults();
      setResults(data);
    } catch (e) {
      console.warn('Failed to load progress', e);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { loadData(); }, []);

  const maxWeekly = Math.max(...stats.weeklyData, 1);

  const getMotivation = () => {
    if (stats.currentStreak >= 7) return "You're on fire! Keep the streak going!";
    if (stats.totalQuizzes >= 10) return "Great progress! You're a quiz master in training!";
    if (stats.totalQuizzes > 0) return "Keep going! Every quiz makes you smarter!";
    return "Start your first quiz to track your progress!";
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingBottom: 80 }]}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={loadData} tintColor={Colors.accent} />
        }
      >
        <Text style={styles.title}>Your Progress</Text>

        <View style={styles.motivationCard}>
          <Text style={styles.motivationText}>{getMotivation()}</Text>
        </View>

        <View style={styles.statsGrid}>
          {[
            { icon: <Target color={Colors.primary} size={20} />, val: stats.totalQuizzes, lbl: 'Total Quizzes', color: Colors.primary },
            { icon: <Award color={Colors.accent} size={20} />, val: `${stats.averageScore}%`, lbl: 'Avg Score', color: Colors.accent },
            { icon: <TrendingUp color={Colors.success} size={20} />, val: `${stats.bestScore}%`, lbl: 'Best Score', color: Colors.success },
            { icon: <Zap color={Colors.warning} size={20} />, val: `${stats.currentStreak}🔥`, lbl: 'Streak', color: Colors.warning },
          ].map((item, i) => (
            <View key={i} style={styles.statBox}>
              {item.icon}
              <Text style={[styles.statVal, { color: item.color }]}>{item.val}</Text>
              <Text style={styles.statLbl}>{item.lbl}</Text>
            </View>
          ))}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Weekly Activity</Text>
          <View style={styles.barChart}>
            {DAYS.map((day, i) => {
              const val = stats.weeklyData[i] || 0;
              const height = Math.max((val / maxWeekly) * 80, 4);
              return (
                <View key={day} style={styles.barWrap}>
                  <Text style={styles.barVal}>{val > 0 ? val : ''}</Text>
                  <View style={styles.barTrack}>
                    <View style={[styles.barFill, { height }]} />
                  </View>
                  <Text style={styles.barDay}>{day}</Text>
                </View>
              );
            })}
          </View>
        </View>

        {results.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Recent Activity</Text>
            {results.slice(0, 5).map((result) => {
              const pct = result.totalQuestions > 0
                ? Math.round((result.score / result.totalQuestions) * 100)
                : 0;
              const color = pct >= 70 ? Colors.success : pct >= 40 ? Colors.accent : Colors.error;
              return (
                <View key={result._id} style={styles.activityRow}>
                  <View style={styles.activityDot} />
                  <View style={styles.activityContent}>
                    <Text style={styles.activityTitle} numberOfLines={1}>
                      {result.quiz?.title ?? 'Quiz'}
                    </Text>
                    <Text style={styles.activityDate}>
                      {new Date(result.completedAt).toLocaleDateString('en-US', {
                        month: 'short', day: 'numeric',
                      })}
                    </Text>
                  </View>
                  <View style={[styles.scorePill, { backgroundColor: color + '22' }]}>
                    <Text style={[styles.scorePillText, { color }]}>{pct}%</Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {results.length === 0 && !isLoading && (
          <View style={styles.emptyCard}>
            <TrendingUp color={Colors.textSecondary} size={48} />
            <Text style={styles.emptyTitle}>No Progress Yet</Text>
            <Text style={styles.emptySubtitle}>Complete your first quiz to see stats here</Text>
          </View>
        )}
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
  title: {
    fontFamily: 'Poppins_700Bold',
    fontSize: Theme.fontSize.xxl,
    color: Colors.textPrimary,
    marginTop: Theme.spacing.md,
    marginBottom: Theme.spacing.md,
  },
  motivationCard: {
    backgroundColor: Colors.accent + '18',
    borderRadius: Theme.borderRadius.lg,
    padding: Theme.spacing.md,
    borderWidth: 1,
    borderColor: Colors.accent + '44',
    marginBottom: Theme.spacing.md,
  },
  motivationText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    color: Colors.accent,
    lineHeight: 22,
    fontStyle: 'italic',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Theme.spacing.sm,
    marginBottom: Theme.spacing.md,
  },
  statBox: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: Colors.card,
    borderRadius: Theme.borderRadius.lg,
    padding: Theme.spacing.md,
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statVal: {
    fontFamily: 'Poppins_700Bold',
    fontSize: Theme.fontSize.xl,
  },
  statLbl: {
    fontFamily: 'Inter_400Regular',
    fontSize: 11,
    color: Colors.textSecondary,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: Theme.borderRadius.lg,
    padding: Theme.spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Theme.spacing.md,
  },
  cardTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 15,
    color: Colors.textPrimary,
    marginBottom: Theme.spacing.md,
  },
  barChart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 120,
    paddingTop: Theme.spacing.sm,
  },
  barWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
  },
  barVal: {
    fontFamily: 'Inter_400Regular',
    fontSize: 10,
    color: Colors.accent,
  },
  barTrack: {
    width: 24,
    height: 80,
    backgroundColor: Colors.surface,
    borderRadius: 4,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    backgroundColor: Colors.accent,
    borderRadius: 4,
  },
  barDay: {
    fontFamily: 'Inter_400Regular',
    fontSize: 10,
    color: Colors.textSecondary,
  },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Theme.spacing.md,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  activityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.accent,
  },
  activityContent: {
    flex: 1,
  },
  activityTitle: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 13,
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  activityDate: {
    fontFamily: 'Inter_400Regular',
    fontSize: 11,
    color: Colors.textSecondary,
  },
  scorePill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Theme.borderRadius.full,
  },
  scorePillText: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 12,
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: Theme.spacing.xxl,
    gap: Theme.spacing.md,
  },
  emptyTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: Theme.fontSize.lg,
    color: Colors.textPrimary,
  },
  emptySubtitle: {
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
});
