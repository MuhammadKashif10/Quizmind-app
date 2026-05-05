import React, { useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  RefreshControl,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Users,
  FileText,
  Upload,
  BookOpen,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  User,
  BookText,
  BarChart3,
  Target,
  AlertCircle,
} from 'lucide-react-native';
import { Colors } from '@/src/constants/colors';
import { Theme } from '@/src/constants/theme';
import { useAuthStore } from '@/src/stores/authStore';
import { useAdminStore } from '@/src/stores/adminStore';

interface StatCardProps {
  icon: React.ReactNode;
  value: string | number;
  label: string;
  trend?: number;
  color: string;
}

function StatCard({ icon, value, label, trend, color }: StatCardProps) {
  return (
    <View style={[styles.statCard, { borderLeftColor: color, borderLeftWidth: 3 }]}>
      <View style={styles.statCardHeader}>
        <View style={[styles.iconContainer, { backgroundColor: color + '20' }]}>
          {icon}
        </View>
        {trend !== undefined && (
          <View style={[styles.trendBadge, { backgroundColor: trend >= 0 ? Colors.success + '20' : Colors.error + '20' }]}>
            {trend >= 0 ? (
              <TrendingUp color={Colors.success} size={14} />
            ) : (
              <TrendingDown color={Colors.error} size={14} />
            )}
            <Text style={[styles.trendText, { color: trend >= 0 ? Colors.success : Colors.error }]}>
              {Math.abs(trend)}%
            </Text>
          </View>
        )}
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

interface QuickActionProps {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  onPress: () => void;
}

function QuickAction({ icon, title, subtitle, onPress }: QuickActionProps) {
  return (
    <Pressable style={styles.quickAction} onPress={onPress}>
      <View style={styles.quickActionIcon}>{icon}</View>
      <View style={styles.quickActionText}>
        <Text style={styles.quickActionTitle}>{title}</Text>
        <Text style={styles.quickActionSubtitle}>{subtitle}</Text>
      </View>
      <ChevronRight color={Colors.textSecondary} size={20} />
    </Pressable>
  );
}

export default function AdminDashboard() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user } = useAuthStore();
  const {
    stats,
    isLoadingStats,
    error,
    fetchStats,
    clearError,
  } = useAdminStore();

  const loadStats = useCallback(() => {
    fetchStats();
  }, [fetchStats]);

  // Show error alert when error occurs
  useEffect(() => {
    if (error) {
      Alert.alert('Error', error, [
        { text: 'OK', onPress: () => clearError() }
      ]);
    }
  }, [error, clearError]);

  useEffect(() => {
    loadStats();
    return () => {
      clearError();
    };
  }, [loadStats, clearError]);

  const onRefresh = useCallback(() => {
    loadStats();
  }, [loadStats]);

  const formatTime = (timestamp: string) => {
    const now = new Date();
    const date = new Date(timestamp);
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  };

  return (
    <ScrollView
      style={[styles.container, { paddingTop: insets.top }]}
      contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 20 }]}
      refreshControl={
        <RefreshControl refreshing={isLoadingStats} onRefresh={onRefresh} tintColor={Colors.primary} />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Admin Dashboard</Text>
          <Text style={styles.headerSubtitle}>QuizMind AI Control Panel</Text>
        </View>
        <View style={styles.adminBadge}>
          <Text style={styles.adminBadgeText}>{user?.role === 'superadmin' ? 'Super Admin' : 'Admin'}</Text>
        </View>
      </View>

      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        {isLoadingStats && !stats ? (
          <View style={styles.loadingStats}>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={styles.loadingText}>Fetching real-time stats...</Text>
          </View>
        ) : (
          <>
            <View style={styles.statsRow}>
              <StatCard
                icon={<Users color={Colors.primary} size={20} />}
                value={formatNumber(stats?.totalUsers || 0)}
                label="Total Users"
                trend={stats?.newUsersTrend}
                color={Colors.primary}
              />
              <StatCard
                icon={<User color={Colors.success} size={20} />}
                value={formatNumber(stats?.newUsersToday || 0)}
                label="New Today"
                color={Colors.success}
              />
            </View>

            <View style={styles.statsRow}>
              <StatCard
                icon={<Target color={Colors.accent} size={20} />}
                value={formatNumber(stats?.totalQuizzes || 0)}
                label="Total Quizzes"
                color={Colors.accent}
              />
              <StatCard
                icon={<FileText color={Colors.highlight} size={20} />}
                value={formatNumber(stats?.quizzesToday || 0)}
                label="Quizzes Today"
                trend={stats?.quizzesTodayTrend}
                color={Colors.highlight}
              />
            </View>

            <View style={styles.statsRow}>
              <StatCard
                icon={<Upload color={Colors.warning} size={20} />}
                value={formatNumber(stats?.totalUploads || 0)}
                label="Total Uploads"
                color={Colors.warning}
              />
              <StatCard
                icon={<BookOpen color={Colors.textSecondary} size={20} />}
                value={formatNumber(stats?.totalBooks || 0)}
                label="Total Books"
                color={Colors.textSecondary}
              />
            </View>
          </>
        )}
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.quickActionsContainer}>
          <QuickAction
            icon={<Users color={Colors.primary} size={22} />}
            title="Manage Users"
            subtitle="View and manage user accounts"
            onPress={() => router.push('/admin/users')}
          />
          <QuickAction
            icon={<BookText color={Colors.accent} size={22} />}
            title="Manage Content"
            subtitle="Books, uploads and library"
            onPress={() => router.push('/admin/content')}
          />
          <QuickAction
            icon={<BarChart3 color={Colors.success} size={22} />}
            title="View Analytics"
            subtitle="App statistics and trends"
            onPress={() => router.push('/admin/analytics')}
          />
          <QuickAction
            icon={<Target color={Colors.highlight} size={22} />}
            title="All Quizzes"
            subtitle="Browse and manage quizzes"
            onPress={() => router.push('/admin/quizzes')}
          />
        </View>
      </View>

      {/* Recent Activity */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Activity</Text>
        <View style={styles.activityContainer}>
          {stats?.recentActivity && stats.recentActivity.length > 0 ? (
            stats.recentActivity.map((activity, index) => (
              <React.Fragment key={`${activity.type}-${index}`}>
                <View style={styles.activityItem}>
                  <View 
                    style={[
                      styles.activityIcon, 
                      { 
                        backgroundColor: 
                          activity.type === 'user' ? Colors.success + '20' : 
                          activity.type === 'quiz' ? Colors.accent + '20' : 
                          Colors.warning + '20' 
                      }
                    ]}
                  >
                    {activity.type === 'user' && <User color={Colors.success} size={16} />}
                    {activity.type === 'quiz' && <Target color={Colors.accent} size={16} />}
                    {activity.type === 'upload' && <Upload color={Colors.warning} size={16} />}
                  </View>
                  <View style={styles.activityText}>
                    <Text style={styles.activityTitle}>{activity.title}</Text>
                    <Text style={styles.activityTime}>
                      {activity.subtitle} {activity.userName ? `• ${activity.userName} ` : ''}• {formatTime(activity.timestamp)}
                    </Text>
                  </View>
                </View>
                {index < stats.recentActivity.length - 1 && <View style={styles.activityDivider} />}
              </React.Fragment>
            ))
          ) : (
            <Text style={styles.noActivityText}>No recent activity</Text>
          )}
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
  content: {
    padding: Theme.spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Theme.spacing.lg,
  },
  headerTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 24,
    color: Colors.textPrimary,
  },
  headerSubtitle: {
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  adminBadge: {
    backgroundColor: Colors.primary + '30',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  adminBadgeText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
    color: Colors.primary,
  },
  loadingStats: {
    padding: Theme.spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.card,
    borderRadius: Theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Theme.spacing.md,
  },
  loadingText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    color: Colors.textSecondary,
  },
  statsGrid: {
    gap: Theme.spacing.md,
    marginBottom: Theme.spacing.lg,
  },
  statsRow: {
    flexDirection: 'row',
    gap: Theme.spacing.md,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: Theme.borderRadius.lg,
    padding: Theme.spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Theme.spacing.sm,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trendBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  trendText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
  },
  statValue: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 28,
    color: Colors.textPrimary,
  },
  statLabel: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  section: {
    marginBottom: Theme.spacing.lg,
  },
  sectionTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 18,
    color: Colors.textPrimary,
    marginBottom: Theme.spacing.md,
  },
  quickActionsContainer: {
    gap: Theme.spacing.sm,
  },
  quickAction: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: Theme.borderRadius.lg,
    padding: Theme.spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  quickActionIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickActionText: {
    flex: 1,
    marginLeft: Theme.spacing.md,
  },
  quickActionTitle: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 16,
    color: Colors.textPrimary,
  },
  quickActionSubtitle: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  activityContainer: {
    backgroundColor: Colors.card,
    borderRadius: Theme.borderRadius.lg,
    padding: Theme.spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Theme.spacing.sm,
  },
  activityIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activityText: {
    flex: 1,
    marginLeft: Theme.spacing.md,
  },
  activityTitle: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
    color: Colors.textPrimary,
  },
  activityTime: {
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  noActivityText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    paddingVertical: Theme.spacing.md,
  },
  activityDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginLeft: 52,
  },
});
