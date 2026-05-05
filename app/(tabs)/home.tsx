import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  RefreshControl,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  FileText,
  Camera,
  Type,
  BookOpen,
  ChevronRight,
  Zap,
  Shield,
  FileQuestion,
} from 'lucide-react-native';
import { Colors } from '@/src/constants/colors';
import { Theme } from '@/src/constants/theme';
import { Config } from '@/src/constants/config';
import { useAuthStore } from '@/src/stores/authStore';
import { useDashboardStore } from '@/src/stores/dashboardStore';
import { CardShimmer } from '@/src/components/common/LoadingShimmer';

const TOKEN_KEY = 'quizmind_token';

function timeAgo(date: string | Date): string {
  const now = new Date();
  const past = new Date(date);
  const diff = Math.floor((now.getTime() - past.getTime()) / 1000);

  if (diff < 60) return 'Just now';
  if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} hours ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)} days ago`;
  return past.toLocaleDateString();
}

function getFileIcon(fileType: string) {
  switch (fileType) {
    case 'pdf':
      return <FileText color={Colors.error} size={20} />;
    case 'image':
      return <Camera color={Colors.highlight} size={20} />;
    case 'text':
      return <Type color="#FF6B00" size={20} />;
    default:
      return <FileText color={Colors.textSecondary} size={20} />;
  }
}

function getDifficultyColor(difficulty: string) {
  switch (difficulty?.toLowerCase()) {
    case 'easy':
      return Colors.success;
    case 'medium':
      return Colors.accent;
    case 'hard':
      return Colors.error;
    default:
      return Colors.textSecondary;
  }
}

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuthStore();
  const { stats, recentUploads, recentQuizzes, isLoading, error, fetchDashboardData } =
    useDashboardStore();

  const [refreshing, setRefreshing] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);

  useFocusEffect(
    useCallback(() => {
      fetchDashboardData();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchDashboardData();
    setRefreshing(false);
  };

  const getInitials = () => {
    if (!user?.name) return '?';
    return user.name
      .split(' ')
      .map((w) => w[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const handleUploadPress = () => {
    router.push('/upload');
  };

  const handleGenerateQuiz = (uploadId: string) => {
    router.push({
      pathname: '/quiz-config',
      params: { uploadId, sourceType: 'upload' },
    });
  };

  const handlePlayQuiz = (quizId: string) => {
    router.push({
      pathname: '/quiz-play',
      params: { quizId },
    });
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.accent}
          />
        }
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>
              Hello, {user?.name?.split(' ')[0] ?? 'there'} 👋
            </Text>
            <Text style={styles.subGreeting}>What will you quiz today?</Text>
          </View>
          <Pressable
            style={styles.avatar}
            onPress={() =>
              user?.role === 'admin' || user?.role === 'superadmin'
                ? router.push('/admin')
                : router.push('/(tabs)/profile')
            }
          >
            {user?.avatar ? (
              <Image source={{ uri: user.avatar }} style={styles.avatarImg} />
            ) : (
              <Text style={styles.avatarText}>{getInitials()}</Text>
            )}
            {(user?.role === 'admin' || user?.role === 'superadmin') && (
              <View style={styles.adminBadge}>
                <Shield
                  color={Colors.textPrimary}
                  size={10}
                  strokeWidth={2.5}
                />
              </View>
            )}
          </Pressable>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Zap color={Colors.accent} size={20} />
            <Text style={styles.statValue}>{stats.totalQuizzes}</Text>
            <Text style={styles.statLabel}>Total Quizzes</Text>
          </View>
          <View style={styles.statCard}>
            <BookOpen color={Colors.highlight} size={20} />
            <Text style={styles.statValue}>{stats.totalUploads}</Text>
            <Text style={styles.statLabel}>Total Uploads</Text>
          </View>
          <View style={styles.statCard}>
            <Zap color={Colors.success} size={20} />
            <Text style={styles.statValue}>{stats.averageScore}%</Text>
            <Text style={styles.statLabel}>Avg Score</Text>
          </View>
          <View style={styles.statCard}>
            <Zap color="#FF6B00" size={20} />
            <Text style={styles.statValue}>{stats.currentStreak}</Text>
            <Text style={styles.statLabel}>Day Streak</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Uploads</Text>
          {isLoading ? (
            <>
              <CardShimmer />
              <CardShimmer />
            </>
          ) : recentUploads.length === 0 ? (
            <View style={styles.emptyCard}>
              <BookOpen color={Colors.textSecondary} size={40} />
              <Text style={styles.emptyTitle}>No uploads yet</Text>
              <Text style={styles.emptySubtitle}>
                Upload your first document!
              </Text>
              <Pressable style={styles.emptyButton} onPress={handleUploadPress}>
                <Text style={styles.emptyButtonText}>Upload Now</Text>
              </Pressable>
            </View>
          ) : (
            recentUploads.map((upload) => (
              <View key={upload.uploadId} style={styles.uploadCard}>
                <View style={styles.uploadIcon}>
                  {getFileIcon(upload.fileType)}
                </View>
                <View style={styles.uploadContent}>
                  <Text style={styles.uploadFileName} numberOfLines={1}>
                    {upload.fileName}
                  </Text>
                  <View style={styles.uploadMeta}>
                    <View
                      style={[
                        styles.typeBadge,
                        {
                          backgroundColor:
                            upload.fileType === 'pdf'
                              ? Colors.error + '22'
                              : upload.fileType === 'image'
                              ? Colors.highlight + '22'
                              : '#FF6B0022',
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.typeBadgeText,
                          {
                            color:
                              upload.fileType === 'pdf'
                                ? Colors.error
                                : upload.fileType === 'image'
                                ? Colors.highlight
                                : '#FF6B00',
                          },
                        ]}
                      >
                        {upload.fileType.toUpperCase()}
                      </Text>
                    </View>
                    {upload.wordCount && (
                      <Text style={styles.uploadWordCount}>
                        {upload.wordCount} words
                      </Text>
                    )}
                    <Text style={styles.uploadTime}>
                      {timeAgo(upload.createdAt)}
                    </Text>
                  </View>
                </View>
                <Pressable
                  style={styles.generateBtn}
                  onPress={() => handleGenerateQuiz(upload.uploadId)}
                >
                  <Text style={styles.generateBtnText}>Generate Quiz</Text>
                </Pressable>
              </View>
            ))
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Quizzes</Text>
          {isLoading ? (
            <>
              <CardShimmer />
              <CardShimmer />
            </>
          ) : recentQuizzes.length === 0 ? (
            <View style={styles.emptyCard}>
              <FileQuestion color={Colors.textSecondary} size={40} />
              <Text style={styles.emptyTitle}>No quizzes yet</Text>
              <Text style={styles.emptySubtitle}>Generate your first quiz!</Text>
              <Pressable style={styles.emptyButton} onPress={handleUploadPress}>
                <Text style={styles.emptyButtonText}>Get Started</Text>
              </Pressable>
            </View>
          ) : (
            recentQuizzes.map((quiz) => (
              <View key={quiz.quizId} style={styles.quizCard}>
                <View style={styles.quizIcon}>
                  <FileQuestion color={Colors.primary} size={20} />
                </View>
                <View style={styles.quizContent}>
                  <Text style={styles.quizTitle} numberOfLines={1}>
                    {quiz.title}
                  </Text>
                  <View style={styles.quizMeta}>
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>
                        {quiz.questionsCount} Qs
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.badge,
                        {
                          backgroundColor:
                            getDifficultyColor(quiz.difficulty) + '22',
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.badgeText,
                          { color: getDifficultyColor(quiz.difficulty) },
                        ]}
                      >
                        {quiz.difficulty}
                      </Text>
                    </View>
                    <Text style={styles.quizTime}>
                      {timeAgo(quiz.createdAt)}
                    </Text>
                  </View>
                </View>
                <View style={styles.quizActions}>
                  <Pressable
                    style={styles.playBtn}
                    onPress={() => handlePlayQuiz(quiz.quizId)}
                  >
                    <Text style={styles.playBtnText}>Play</Text>
                  </Pressable>
                </View>
              </View>
            ))
          )}
        </View>

        <View style={{ height: 80 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Theme.spacing.md,
    paddingTop: Theme.spacing.md,
    paddingBottom: Theme.spacing.sm,
  },
  greeting: {
    fontFamily: 'Poppins_700Bold',
    fontSize: Theme.fontSize.xl,
    color: Colors.textPrimary,
  },
  subGreeting: {
    fontFamily: 'Inter_400Regular',
    fontSize: Theme.fontSize.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.accent,
    overflow: 'hidden',
  },
  avatarImg: {
    width: '100%',
    height: '100%',
  },
  avatarText: {
    color: Colors.textPrimary,
    fontFamily: 'Poppins_700Bold',
    fontSize: 15,
  },
  adminBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    backgroundColor: Colors.accent,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.background,
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: Theme.spacing.md,
    gap: Theme.spacing.sm,
    marginBottom: Theme.spacing.lg,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: Theme.borderRadius.lg,
    padding: Theme.spacing.sm,
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statValue: {
    fontFamily: 'Poppins_700Bold',
    fontSize: Theme.fontSize.md,
    color: Colors.textPrimary,
  },
  statLabel: {
    fontFamily: 'Inter_400Regular',
    fontSize: 10,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  section: {
    marginBottom: Theme.spacing.lg,
  },
  sectionTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: Theme.fontSize.lg,
    color: Colors.textPrimary,
    paddingHorizontal: Theme.spacing.md,
    marginBottom: Theme.spacing.sm,
  },
  uploadCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    marginHorizontal: Theme.spacing.md,
    marginBottom: Theme.spacing.sm,
    borderRadius: Theme.borderRadius.lg,
    padding: Theme.spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Theme.spacing.sm,
  },
  uploadIcon: {
    width: 44,
    height: 44,
    borderRadius: Theme.borderRadius.sm,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadContent: {
    flex: 1,
  },
  uploadFileName: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 13,
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  uploadMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Theme.spacing.sm,
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Theme.borderRadius.sm,
  },
  typeBadgeText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 10,
  },
  uploadWordCount: {
    fontFamily: 'Inter_400Regular',
    fontSize: 11,
    color: Colors.textSecondary,
  },
  uploadTime: {
    fontFamily: 'Inter_400Regular',
    fontSize: 11,
    color: Colors.textSecondary,
  },
  generateBtn: {
    backgroundColor: Colors.accent,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Theme.borderRadius.sm,
  },
  generateBtnText: {
    color: Colors.textPrimary,
    fontFamily: 'Inter_600SemiBold',
    fontSize: 11,
  },
  quizCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    marginHorizontal: Theme.spacing.md,
    marginBottom: Theme.spacing.sm,
    borderRadius: Theme.borderRadius.lg,
    padding: Theme.spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Theme.spacing.sm,
  },
  quizIcon: {
    width: 44,
    height: 44,
    borderRadius: Theme.borderRadius.sm,
    backgroundColor: Colors.primary + '33',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quizContent: {
    flex: 1,
  },
  quizTitle: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 13,
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  quizMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Theme.spacing.sm,
  },
  badge: {
    backgroundColor: Colors.surface,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Theme.borderRadius.sm,
  },
  badgeText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 10,
    color: Colors.textSecondary,
  },
  quizTime: {
    fontFamily: 'Inter_400Regular',
    fontSize: 11,
    color: Colors.textSecondary,
  },
  quizActions: {
    flexDirection: 'row',
    gap: Theme.spacing.sm,
  },
  playBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Theme.borderRadius.sm,
  },
  playBtnText: {
    color: Colors.textPrimary,
    fontFamily: 'Inter_600SemiBold',
    fontSize: 11,
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: Theme.spacing.xl,
    paddingHorizontal: Theme.spacing.md,
    backgroundColor: Colors.card,
    marginHorizontal: Theme.spacing.md,
    borderRadius: Theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Theme.spacing.sm,
  },
  emptyTitle: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 16,
    color: Colors.textPrimary,
    marginTop: Theme.spacing.sm,
  },
  emptySubtitle: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    color: Colors.textSecondary,
  },
  emptyButton: {
    backgroundColor: Colors.accent,
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: Theme.borderRadius.md,
    marginTop: Theme.spacing.sm,
  },
  emptyButtonText: {
    color: Colors.textPrimary,
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
  },
});
