import React, { useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Users,
  Target,
  Upload,
  TrendingUp,
  BookOpen,
  Award,
  BarChart3,
} from 'lucide-react-native';
import { Colors } from '@/src/constants/colors';
import { Theme } from '@/src/constants/theme';
import { useAdminStore } from '@/src/stores/adminStore';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Simple Bar Chart Component
function SimpleBarChart({
  data,
  color,
}: {
  data: Array<{ label: string; value: number }>;
  color: string;
}) {
  const maxValue = Math.max(...data.map((d) => d.value), 1);

  return (
    <View style={chartStyles.container}>
      <View style={chartStyles.barsContainer}>
        {data.map((item, index) => (
          <View key={index} style={chartStyles.barWrapper}>
            <View style={chartStyles.barColumn}>
              <View
                style={[
                  chartStyles.bar,
                  {
                    height: `${(item.value / maxValue) * 100}%`,
                    backgroundColor: color,
                  },
                ]}
              />
            </View>
            <Text style={chartStyles.barLabel}>{item.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const chartStyles = StyleSheet.create({
  container: {
    paddingVertical: Theme.spacing.md,
  },
  barsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    height: 150,
    paddingHorizontal: Theme.spacing.sm,
  },
  barWrapper: {
    alignItems: 'center',
    flex: 1,
  },
  barColumn: {
    height: 120,
    justifyContent: 'flex-end',
    width: '100%',
    alignItems: 'center',
  },
  bar: {
    width: 24,
    minHeight: 4,
    borderRadius: 4,
  },
  barLabel: {
    fontFamily: 'Inter_400Regular',
    fontSize: 10,
    color: Colors.textSecondary,
    marginTop: 8,
  },
});

// Stat Row Component
function StatRow({
  label,
  value,
  subtext,
  icon: Icon,
  color,
}: {
  label: string;
  value: string | number;
  subtext?: string;
  icon: React.ElementType;
  color: string;
}) {
  return (
    <View style={styles.statRow}>
      <View style={[styles.statIcon, { backgroundColor: color + '20' }]}>
        <Icon color={color} size={20} />
      </View>
      <View style={styles.statContent}>
        <Text style={styles.statLabel}>{label}</Text>
        <Text style={styles.statValue}>{value}</Text>
        {subtext && <Text style={styles.statSubtext}>{subtext}</Text>}
      </View>
    </View>
  );
}

// Rank List Component
function RankList({
  title,
  icon: Icon,
  items,
  color,
}: {
  title: string;
  icon: React.ElementType;
  items: Array<{ name: string; value: number }>;
  color: string;
}) {
  return (
    <View style={styles.rankCard}>
      <View style={styles.rankHeader}>
        <View style={[styles.rankIcon, { backgroundColor: color + '20' }]}>
          <Icon color={color} size={20} />
        </View>
        <Text style={styles.rankTitle}>{title}</Text>
      </View>
      <View style={styles.rankList}>
        {items.length > 0 ? (
          items.map((item, index) => (
            <View key={index} style={styles.rankItem}>
              <View style={styles.rankNumber}>
                <Text
                  style={[
                    styles.rankNumberText,
                    index < 3 && styles.rankNumberTop,
                  ]}
                >
                  {index + 1}
                </Text>
              </View>
              <Text style={styles.rankItemName} numberOfLines={1}>
                {item.name}
              </Text>
              <Text style={styles.rankItemValue}>{item.value}</Text>
            </View>
          ))
        ) : (
          <Text style={styles.noDataText}>No data available</Text>
        )}
      </View>
    </View>
  );
}

export default function AnalyticsScreen() {
  const insets = useSafeAreaInsets();
  const { stats, isLoadingStats, fetchStats, clearError } = useAdminStore();

  const loadStats = useCallback(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    loadStats();
    return () => {
      clearError();
    };
  }, [loadStats, clearError]);

  const onRefresh = useCallback(() => {
    loadStats();
  }, [loadStats]);

  // Format data for charts
  const quizzesByDayData =
    stats?.quizzesByDay?.map((d) => ({
      label: new Date(d.date).toLocaleDateString('en-US', { weekday: 'narrow' }),
      value: d.count,
    })) || [];

  const formatNumber = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  };

  return (
    <ScrollView
      style={[styles.container, { paddingTop: insets.top }]}
      contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
      refreshControl={
        <RefreshControl
          refreshing={isLoadingStats}
          onRefresh={onRefresh}
          tintColor={Colors.primary}
        />
      }
    >
      {/* Overview Stats */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Overview</Text>
        <View style={styles.overviewGrid}>
          <View style={styles.overviewRow}>
            <StatRow
              label="Total Users"
              value={formatNumber(stats?.totalUsers || 0)}
              subtext={`+${stats?.newUsersToday || 0} today`}
              icon={Users}
              color={Colors.primary}
            />
            <StatRow
              label="Total Quizzes"
              value={formatNumber(stats?.totalQuizzes || 0)}
              subtext={`+${stats?.quizzesToday || 0} today`}
              icon={Target}
              color={Colors.accent}
            />
          </View>
          <View style={styles.overviewRow}>
            <StatRow
              label="Total Uploads"
              value={formatNumber(stats?.totalUploads || 0)}
              subtext={`+${stats?.uploadsToday || 0} today`}
              icon={Upload}
              color={Colors.warning}
            />
            <StatRow
              label="Total Books"
              value={formatNumber(stats?.totalBooks || 0)}
              icon={BookOpen}
              color={Colors.success}
            />
          </View>
        </View>
      </View>

      {/* Activity Chart */}
      {quizzesByDayData.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Activity (Last 7 Days)</Text>
          <View style={styles.chartCard}>
            <View style={styles.chartHeader}>
              <BarChart3 color={Colors.primary} size={20} />
              <Text style={styles.chartTitle}>Quizzes Generated</Text>
            </View>
            <SimpleBarChart data={quizzesByDayData} color={Colors.primary} />
          </View>
        </View>
      )}

      {/* Rank Lists */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Leaderboards</Text>
        <RankList
          title="Most Active Users"
          icon={Award}
          color={Colors.accent}
          items={
            stats?.mostActiveUsers?.map((u) => ({
              name: u.userName,
              value: u.quizCount,
            })) || []
          }
        />
      </View>

      <View style={styles.section}>
        <RankList
          title="Popular Subjects"
          icon={BookOpen}
          color={Colors.success}
          items={
            stats?.mostUsedSubjects?.map((s) => ({
              name: s.subject,
              value: s.count,
            })) || []
          }
        />
      </View>

      {/* Additional Stats */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Additional Insights</Text>
        <View style={styles.insightsCard}>
          <View style={styles.insightRow}>
            <Text style={styles.insightLabel}>Active Users Today</Text>
            <Text style={styles.insightValue}>
              {stats?.activeUsersToday || 0}
            </Text>
          </View>
          <View style={styles.insightDivider} />
          <View style={styles.insightRow}>
            <Text style={styles.insightLabel}>New Users This Week</Text>
            <Text style={styles.insightValue}>
              {stats?.newUsersThisWeek || 0}
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  section: {
    padding: Theme.spacing.md,
    paddingTop: Theme.spacing.lg,
  },
  sectionTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 20,
    color: Colors.textPrimary,
    marginBottom: Theme.spacing.md,
  },
  overviewGrid: {
    gap: Theme.spacing.md,
  },
  overviewRow: {
    flexDirection: 'row',
    gap: Theme.spacing.md,
  },
  statRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: Theme.borderRadius.lg,
    padding: Theme.spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Theme.spacing.md,
  },
  statContent: {
    flex: 1,
  },
  statLabel: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    color: Colors.textSecondary,
  },
  statValue: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 24,
    color: Colors.textPrimary,
  },
  statSubtext: {
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    color: Colors.success,
    marginTop: 2,
  },
  chartCard: {
    backgroundColor: Colors.card,
    borderRadius: Theme.borderRadius.lg,
    padding: Theme.spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chartHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: Theme.spacing.md,
  },
  chartTitle: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 16,
    color: Colors.textPrimary,
  },
  rankCard: {
    backgroundColor: Colors.card,
    borderRadius: Theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  rankHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: Theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  rankIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankTitle: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 16,
    color: Colors.textPrimary,
  },
  rankList: {
    padding: Theme.spacing.sm,
  },
  rankItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: Theme.spacing.sm,
  },
  rankNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Theme.spacing.md,
  },
  rankNumberText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 13,
    color: Colors.textSecondary,
  },
  rankNumberTop: {
    color: Colors.accent,
  },
  rankItemName: {
    flex: 1,
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    color: Colors.textPrimary,
  },
  rankItemValue: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 14,
    color: Colors.textSecondary,
  },
  noDataText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    paddingVertical: Theme.spacing.lg,
  },
  insightsCard: {
    backgroundColor: Colors.card,
    borderRadius: Theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  insightRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Theme.spacing.md,
  },
  insightDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginHorizontal: Theme.spacing.md,
  },
  insightLabel: {
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
    color: Colors.textSecondary,
  },
  insightValue: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 18,
    color: Colors.textPrimary,
  },
});
