import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  TextInput,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Search,
  ChevronRight,
  Shield,
  Ban,
  Circle,
} from 'lucide-react-native';
import { Colors } from '@/src/constants/colors';
import { Theme } from '@/src/constants/theme';
import { useAdminStore } from '@/src/stores/adminStore';
import { AdminUser, UserFilter } from '@/src/types';

const FILTERS: { key: UserFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'blocked', label: 'Blocked' },
  { key: 'admins', label: 'Admins' },
];

function UserCard({
  user,
  onPress,
}: {
  user: AdminUser;
  onPress: () => void;
}) {
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((w) => w[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <Pressable style={styles.userCard} onPress={onPress}>
      <View style={styles.userCardContent}>
        <View style={styles.avatarSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{getInitials(user.name)}</Text>
          </View>
          {user.isBlocked && (
            <View style={styles.blockedBadge}>
              <Ban color={Colors.error} size={10} />
            </View>
          )}
        </View>

        <View style={styles.userInfo}>
          <View style={styles.nameRow}>
            <Text style={styles.userName}>{user.name}</Text>
            {user.role !== 'user' && (
              <View style={[styles.roleBadge, user.role === 'superadmin' && styles.superAdminBadge]}>
                <Shield
                  color={user.role === 'superadmin' ? Colors.accent : Colors.primary}
                  size={10}
                />
                <Text
                  style={[
                    styles.roleText,
                    user.role === 'superadmin' && styles.superAdminText,
                  ]}
                >
                  {user.role === 'superadmin' ? 'Super' : 'Admin'}
                </Text>
              </View>
            )}
          </View>
          <Text style={styles.userEmail}>{user.email}</Text>
          <View style={styles.userMeta}>
            <Text style={styles.metaText}>Joined {formatDate(user.createdAt)}</Text>
            <Text style={styles.metaDot}> • </Text>
            <Text style={styles.metaText}>{user.totalQuizzes || 0} quizzes</Text>
          </View>
        </View>

        <View style={styles.statusSection}>
          <View
            style={[
              styles.statusDot,
              { backgroundColor: user.isBlocked ? Colors.error : Colors.success },
            ]}
          />
          <ChevronRight color={Colors.textSecondary} size={20} />
        </View>
      </View>
    </Pressable>
  );
}

export default function UsersScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { users, totalUsers, isLoadingUsers, fetchUsers, clearError } =
    useAdminStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<UserFilter>('all');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const loadUsers = useCallback(
    async (pageNum: number, append = false) => {
      await fetchUsers(pageNum, activeFilter, searchQuery);

      // Check if we have more pages
      const totalPages = Math.ceil(totalUsers / 20);
      setHasMore(pageNum < totalPages);
    },
    [activeFilter, searchQuery, totalUsers, fetchUsers]
  );

  useEffect(() => {
    setPage(1);
    loadUsers(1, false);
  }, [activeFilter, searchQuery]);

  const onRefresh = useCallback(() => {
    setPage(1);
    loadUsers(1, false);
  }, [loadUsers]);

  const onLoadMore = () => {
    if (!isLoadingUsers && hasMore) {
      const nextPage = page + 1;
      setPage(nextPage);
      loadUsers(nextPage, true);
    }
  };

  const handleUserPress = (userId: string) => {
    router.push(`/admin/user-detail?userId=${userId}`);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Search color={Colors.textSecondary} size={20} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search users by name or email..."
            placeholderTextColor={Colors.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      {/* Filter Chips */}
      <View style={styles.filterContainer}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={FILTERS}
          keyExtractor={(item) => item.key}
          contentContainerStyle={styles.filterList}
          renderItem={({ item }) => (
            <Pressable
              style={[
                styles.filterChip,
                activeFilter === item.key && styles.filterChipActive,
              ]}
              onPress={() => setActiveFilter(item.key)}
            >
              <Text
                style={[
                  styles.filterChipText,
                  activeFilter === item.key && styles.filterChipTextActive,
                ]}
              >
                {item.label}
              </Text>
            </Pressable>
          )}
        />
      </View>

      {/* Users List */}
      <FlatList
        data={users}
        keyExtractor={(item) => item._id}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: insets.bottom + 20 },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={isLoadingUsers && page === 1}
            onRefresh={onRefresh}
            tintColor={Colors.primary}
          />
        }
        onEndReached={onLoadMore}
        onEndReachedThreshold={0.5}
        ListEmptyComponent={() =>
          !isLoadingUsers ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No users found</Text>
            </View>
          ) : null
        }
        ListFooterComponent={() =>
          isLoadingUsers && page > 1 ? (
            <ActivityIndicator
              style={styles.loadMoreIndicator}
              color={Colors.primary}
            />
          ) : null
        }
        renderItem={({ item }) => (
          <UserCard user={item} onPress={() => handleUserPress(item._id)} />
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
    paddingVertical: Theme.spacing.sm,
  },
  filterList: {
    paddingHorizontal: Theme.spacing.md,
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
    paddingHorizontal: Theme.spacing.md,
    paddingTop: Theme.spacing.sm,
  },
  userCard: {
    backgroundColor: Colors.card,
    borderRadius: Theme.borderRadius.lg,
    marginBottom: Theme.spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  userCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Theme.spacing.md,
    gap: Theme.spacing.md,
  },
  avatarSection: {
    position: 'relative',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 16,
    color: Colors.textPrimary,
  },
  blockedBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.error,
  },
  userInfo: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Theme.spacing.sm,
  },
  userName: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 16,
    color: Colors.textPrimary,
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.primary + '20',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  superAdminBadge: {
    backgroundColor: Colors.accent + '20',
  },
  roleText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 10,
    color: Colors.primary,
  },
  superAdminText: {
    color: Colors.accent,
  },
  userEmail: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  userMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  metaText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    color: Colors.textSecondary,
  },
  metaDot: {
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    color: Colors.textSecondary,
    marginHorizontal: 4,
  },
  statusSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Theme.spacing.sm,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  emptyContainer: {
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
    marginVertical: Theme.spacing.md,
  },
});
