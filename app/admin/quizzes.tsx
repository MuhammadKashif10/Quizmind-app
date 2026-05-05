import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  TextInput,
  RefreshControl,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Search,
  Target,
  Clock,
  Trash2,
  ChevronRight,
  FileText,
} from 'lucide-react-native';
import { Colors } from '@/src/constants/colors';
import { Theme } from '@/src/constants/theme';
import { useAdminStore } from '@/src/stores/adminStore';
import { AdminQuiz, QuizFilter } from '@/src/types';

const FILTERS: { key: QuizFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'today', label: 'Today' },
  { key: 'week', label: 'This Week' },
];

const DIFFICULTY_COLORS = {
  Easy: Colors.success,
  Medium: Colors.warning,
  Hard: Colors.error,
};

function QuizCard({
  quiz,
  onDelete,
}: {
  quiz: AdminQuiz;
  onDelete: () => void;
}) {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 1) {
      return 'Just now';
    } else if (diffInHours < 24) {
      return `${Math.floor(diffInHours)} hours ago`;
    } else {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
    }
  };

  const difficulty = quiz.config?.difficulty || 'Medium';
  const difficultyColor =
    DIFFICULTY_COLORS[difficulty as keyof typeof DIFFICULTY_COLORS] ||
    Colors.warning;

  return (
    <View style={styles.quizCard}>
      <View style={styles.quizCardContent}>
        <View style={styles.quizHeader}>
          <View style={styles.quizIcon}>
            <Target color={Colors.accent} size={24} />
          </View>
          <View style={styles.difficultyBadge}>
            <Text
              style={[styles.difficultyText, { color: difficultyColor }]}
            >
              {difficulty}
            </Text>
          </View>
        </View>

        <Text style={styles.quizTitle} numberOfLines={2}>
          {quiz.title}
        </Text>

        <Text style={styles.quizUser}>
          by {quiz.userName || 'Unknown User'}
        </Text>

        <View style={styles.quizMeta}>
          <View style={styles.quizMetaItem}>
            <FileText color={Colors.textSecondary} size={14} />
            <Text style={styles.quizMetaText}>
              {quiz.questionCount || quiz.questions?.length || 0} questions
            </Text>
          </View>
          <View style={styles.quizMetaItem}>
            <Clock color={Colors.textSecondary} size={14} />
            <Text style={styles.quizMetaText}>
              {formatDate(quiz.createdAt)}
            </Text>
          </View>
        </View>

        <View style={styles.quizFooter}>
          <Text style={styles.sourceType}>
            Source: {quiz.sourceType}
          </Text>
          <Pressable
            style={styles.deleteButton}
            onPress={onDelete}
          >
            <Trash2 color={Colors.error} size={18} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

export default function QuizzesScreen() {
  const insets = useSafeAreaInsets();
  const { quizzes, totalQuizzes, isLoadingQuizzes, fetchQuizzes, deleteQuiz } =
    useAdminStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<QuizFilter>('all');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const loadQuizzes = useCallback(
    async (pageNum: number, append = false) => {
      await fetchQuizzes(pageNum, activeFilter);

      const totalPages = Math.ceil(totalQuizzes / 20);
      setHasMore(pageNum < totalPages);
    },
    [activeFilter, totalQuizzes, fetchQuizzes]
  );

  const onRefresh = useCallback(() => {
    setPage(1);
    loadQuizzes(1, false);
  }, [loadQuizzes]);

  const onLoadMore = () => {
    if (!isLoadingQuizzes && hasMore) {
      const nextPage = page + 1;
      setPage(nextPage);
      loadQuizzes(nextPage, true);
    }
  };

  const handleDeleteQuiz = (quizId: string) => {
    Alert.alert(
      'Delete Quiz',
      'Are you sure you want to delete this quiz? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteQuiz(quizId);
          },
        },
      ]
    );
  };

  // Filter quizzes by search query (client-side)
  const filteredQuizzes = searchQuery
    ? quizzes.filter(
        (q) =>
          q.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          q.userName?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : quizzes;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Search color={Colors.textSecondary} size={20} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search quizzes by title or user..."
            placeholderTextColor={Colors.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      {/* Filter Chips */}
      <View style={styles.filterContainer}>
        {FILTERS.map((filter) => (
          <Pressable
            key={filter.key}
            style={[
              styles.filterChip,
              activeFilter === filter.key && styles.filterChipActive,
            ]}
            onPress={() => {
              setActiveFilter(filter.key);
              onRefresh();
            }}
          >
            <Text
              style={[
                styles.filterChipText,
                activeFilter === filter.key && styles.filterChipTextActive,
              ]}
            >
              {filter.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Quizzes Grid */}
      <FlatList
        data={filteredQuizzes}
        keyExtractor={(item) => item._id}
        numColumns={2}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: insets.bottom + 20 },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={isLoadingQuizzes && page === 1}
            onRefresh={onRefresh}
            tintColor={Colors.primary}
          />
        }
        onEndReached={onLoadMore}
        onEndReachedThreshold={0.5}
        ListEmptyComponent={() =>
          !isLoadingQuizzes ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No quizzes found</Text>
            </View>
          ) : null
        }
        ListFooterComponent={() =>
          isLoadingQuizzes && page > 1 ? (
            <View style={styles.loadMoreIndicator}>
              <Text style={styles.loadMoreText}>Loading...</Text>
            </View>
          ) : null
        }
        columnWrapperStyle={styles.quizGrid}
        renderItem={({ item }) => (
          <View style={styles.quizGridItem}>
            <QuizCard
              quiz={item}
              onDelete={() => handleDeleteQuiz(item._id)}
            />
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  searchContainer: {
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: Theme.spacing.sm,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: Theme.borderRadius.lg,
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Theme.spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
    color: Colors.textPrimary,
    padding: 0,
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: Theme.spacing.sm,
    gap: Theme.spacing.sm,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterChipText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
    color: Colors.textSecondary,
  },
  filterChipTextActive: {
    color: Colors.textPrimary,
  },
  listContent: {
    padding: Theme.spacing.md,
  },
  quizGrid: {
    justifyContent: 'space-between',
  },
  quizGridItem: {
    width: '48%',
  },
  quizCard: {
    backgroundColor: Colors.card,
    borderRadius: Theme.borderRadius.lg,
    marginBottom: Theme.spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  quizCardContent: {
    padding: Theme.spacing.md,
  },
  quizHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Theme.spacing.sm,
  },
  quizIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: Colors.accent + '20',
    alignItems: 'center',
    justifyContent: 'center',
  },
  difficultyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: Colors.surface,
  },
  difficultyText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 11,
  },
  quizTitle: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 15,
    color: Colors.textPrimary,
    minHeight: 40,
  },
  quizUser: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  quizMeta: {
    flexDirection: 'row',
    gap: Theme.spacing.md,
    marginTop: Theme.spacing.sm,
  },
  quizMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  quizMetaText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    color: Colors.textSecondary,
  },
  quizFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Theme.spacing.md,
    paddingTop: Theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  sourceType: {
    fontFamily: 'Inter_400Regular',
    fontSize: 11,
    color: Colors.textSecondary,
    textTransform: 'capitalize',
  },
  deleteButton: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: Colors.error + '20',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Theme.spacing.xl * 2,
  },
  emptyText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 16,
    color: Colors.textSecondary,
  },
  loadMoreIndicator: {
    paddingVertical: Theme.spacing.md,
    alignItems: 'center',
  },
  loadMoreText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    color: Colors.textSecondary,
  },
});
