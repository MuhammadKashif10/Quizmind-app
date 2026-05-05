import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Ban,
  UserX,
  Shield,
  Target,
  Upload,
  Clock,
  ChevronRight,
} from 'lucide-react-native';
import { Colors } from '@/src/constants/colors';
import { Theme } from '@/src/constants/theme';
import { useAuthStore } from '@/src/stores/authStore';
import { useAdminStore } from '@/src/stores/adminStore';

export default function UserDetailScreen() {
  const params = useLocalSearchParams();
  const userId = typeof params.userId === 'string' ? params.userId : params.userId?.[0];
  
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user: currentAdmin } = useAuthStore();
  const {
    currentUser,
    isLoadingUserDetail,
    isActionLoading,
    fetchUserDetail,
    blockUser,
    deleteUser,
    changeUserRole,
    clearCurrentUser,
  } = useAdminStore();

  const [isBlocked, setIsBlocked] = useState(false);

  useEffect(() => {
    console.log('UserDetailScreen active for userId:', userId);
    console.log('isActionLoading state:', isActionLoading);
  }, [userId, isActionLoading]);

  useEffect(() => {
    if (userId) {
      fetchUserDetail(userId);
    }
    return () => {
      clearCurrentUser();
    };
  }, [userId, fetchUserDetail, clearCurrentUser]);

  useEffect(() => {
    if (currentUser) {
      setIsBlocked(currentUser.isBlocked || false);
    }
  }, [currentUser]);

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
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const handleBlockUser = async () => {
    console.log('handleBlockUser action triggered', { userId, isBlocked });
    const newBlockedState = !isBlocked;
    const action = newBlockedState ? 'Block' : 'Unblock';

    if (Platform.OS === 'web') {
      const confirmed = window.confirm(`Are you sure you want to ${action.toLowerCase()} ${currentUser?.name}?`);
      if (confirmed && userId) {
        const success = await blockUser(userId, newBlockedState);
        if (success) setIsBlocked(newBlockedState);
      }
      return;
    }

    Alert.alert(
      `${action} User`,
      `Are you sure you want to ${action.toLowerCase()} ${currentUser?.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: action,
          style: newBlockedState ? 'destructive' : 'default',
          onPress: async () => {
            if (userId) {
              const success = await blockUser(userId, newBlockedState);
              if (success) {
                setIsBlocked(newBlockedState);
              }
            }
          },
        },
      ]
    );
  };

  const handleDeleteUser = () => {
    console.log('handleDeleteUser action triggered', { userId });
    if (Platform.OS === 'web') {
      const confirmed = window.confirm(`This will permanently delete ${currentUser?.name} and ALL their data. This action cannot be undone. Proceed?`);
      if (confirmed && userId) {
        deleteUser(userId).then(success => {
          if (success) router.back();
        });
      }
      return;
    }

    Alert.alert(
      'Delete User',
      `This will permanently delete ${currentUser?.name} and ALL their data (quizzes, uploads, results). This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            if (userId) {
              const success = await deleteUser(userId);
              if (success) {
                router.back();
              }
            }
          },
        },
      ]
    );
  };

  const handleChangeRole = () => {
    console.log('handleChangeRole action triggered', { userId, currentRole: currentUser?.role });
    const newRole = currentUser?.role === 'admin' ? 'user' : 'admin';
    const action = newRole === 'admin' ? 'Make Admin' : 'Remove Admin';

    if (Platform.OS === 'web') {
      const confirmed = window.confirm(`Are you sure you want to ${action.toLowerCase()} ${currentUser?.name}?`);
      if (confirmed && userId) {
        changeUserRole(userId, newRole);
      }
      return;
    }

    Alert.alert(
      action,
      `Are you sure you want to ${action.toLowerCase()} ${currentUser?.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: action,
          onPress: async () => {
            if (userId) {
              await changeUserRole(userId, newRole);
            }
          },
        },
      ]
    );
  };

  if (isLoadingUserDetail) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!currentUser) {
    return (
      <View style={[styles.container, styles.centered]}>
        <Text style={styles.errorText}>User not found</Text>
      </View>
    );
  }

  const isSuperAdmin = currentAdmin?.role === 'superadmin';
  const isOwnProfile = currentAdmin?._id === userId;

  return (
    <ScrollView
      style={[styles.container, { paddingTop: insets.top }]}
      contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
    >
      {/* User Header */}
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{getInitials(currentUser.name)}</Text>
        </View>
        <Text style={styles.name}>{currentUser.name}</Text>
        <Text style={styles.email}>{currentUser.email}</Text>

        {currentUser.role !== 'user' && (
          <View
            style={[
              styles.roleBadge,
              currentUser.role === 'superadmin' && styles.superAdminBadge,
            ]}
          >
            <Shield
              color={
                currentUser.role === 'superadmin' ? Colors.accent : Colors.primary
              }
              size={14}
            />
            <Text
              style={[
                styles.roleText,
                currentUser.role === 'superadmin' && styles.superAdminText,
              ]}
            >
              {currentUser.role === 'superadmin'
                ? 'Super Administrator'
                : 'Administrator'}
            </Text>
          </View>
        )}

        {isBlocked && (
          <View style={styles.blockedBanner}>
            <Ban color={Colors.error} size={16} />
            <Text style={styles.blockedText}>This user is blocked</Text>
          </View>
        )}
      </View>

      {/* Stats Row */}
      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Target color={Colors.accent} size={24} />
          <Text style={styles.statValue}>{currentUser.totalQuizzes || 0}</Text>
          <Text style={styles.statLabel}>Quizzes</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statBox}>
          <Upload color={Colors.warning} size={24} />
          <Text style={styles.statValue}>{currentUser.totalUploads || 0}</Text>
          <Text style={styles.statLabel}>Uploads</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statBox}>
          <Clock color={Colors.primary} size={24} />
          <Text style={styles.statLabel}>Joined</Text>
          <Text style={styles.statDate}>
            {formatDate(currentUser.createdAt).split(' ').slice(0, 2).join(' ')}
          </Text>
        </View>
      </View>

      {/* Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Actions</Text>

        {!isOwnProfile && (
          <>
            <TouchableOpacity
              style={[styles.actionButton, isBlocked && styles.unblockButton, isActionLoading && { opacity: 0.5 }]}
              onPress={() => {
                console.log('Block/Unblock button pressed');
                handleBlockUser();
              }}
              disabled={isActionLoading}
              activeOpacity={0.7}
            >
              <View style={styles.actionIcon}>
                <Ban color={isBlocked ? Colors.success : Colors.error} size={20} />
              </View>
              <Text
                style={[
                  styles.actionText,
                  isBlocked && { color: Colors.success },
                ]}
              >
                {isBlocked ? 'Unblock User' : 'Block User'}
              </Text>
            </TouchableOpacity>

            {isSuperAdmin && currentUser.role !== 'superadmin' && (
              <TouchableOpacity
                style={[styles.actionButton, isActionLoading && { opacity: 0.5 }]}
                onPress={() => {
                  console.log('Change Role button pressed');
                  handleChangeRole();
                }}
                disabled={isActionLoading}
                activeOpacity={0.7}
              >
                <View style={styles.actionIcon}>
                  <Shield color={Colors.primary} size={20} />
                </View>
                <Text style={styles.actionText}>
                  {currentUser.role === 'admin'
                    ? 'Remove Admin Role'
                    : 'Make Admin'}
                </Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={[styles.actionButton, styles.deleteButton, isActionLoading && { opacity: 0.5 }]}
              onPress={() => {
                console.log('Delete button pressed');
                handleDeleteUser();
              }}
              disabled={isActionLoading}
              activeOpacity={0.7}
            >
              <View style={styles.actionIcon}>
                <UserX color={Colors.error} size={20} />
              </View>
              <Text style={[styles.actionText, { color: Colors.error }]}>
                Delete User
              </Text>
            </TouchableOpacity>
          </>
        )}

        {isOwnProfile && (
          <Text style={styles.ownProfileText}>
            You cannot modify your own account from here.
          </Text>
        )}
      </View>

      {/* Account Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account Information</Text>
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>User ID</Text>
            <Text style={styles.infoValue}>{currentUser._id.slice(0, 8)}...</Text>
          </View>
          <View style={styles.infoDivider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Email Verified</Text>
            <Text style={styles.infoValue}>
              {currentUser.isVerified ? 'Yes' : 'No'}
            </Text>
          </View>
          <View style={styles.infoDivider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Account Created</Text>
            <Text style={styles.infoValue}>
              {formatDate(currentUser.createdAt)}
            </Text>
          </View>
          <View style={styles.infoDivider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Last Active</Text>
            <Text style={styles.infoValue}>
              {currentUser.lastActiveDate || 'Never'}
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
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 16,
    color: Colors.textSecondary,
  },
  header: {
    alignItems: 'center',
    padding: Theme.spacing.lg,
    paddingTop: Theme.spacing.xl,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Theme.spacing.md,
  },
  avatarText: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 36,
    color: Colors.textPrimary,
  },
  name: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 24,
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  email: {
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
    color: Colors.textSecondary,
    marginBottom: Theme.spacing.sm,
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.primary + '20',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  superAdminBadge: {
    backgroundColor: Colors.accent + '20',
  },
  roleText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
    color: Colors.primary,
  },
  superAdminText: {
    color: Colors.accent,
  },
  blockedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.error + '20',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    marginTop: Theme.spacing.md,
  },
  blockedText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
    color: Colors.error,
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: Colors.card,
    borderRadius: Theme.borderRadius.lg,
    marginHorizontal: Theme.spacing.md,
    padding: Theme.spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    backgroundColor: Colors.border,
  },
  statValue: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 28,
    color: Colors.textPrimary,
    marginTop: Theme.spacing.sm,
  },
  statLabel: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  statDate: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 13,
    color: Colors.textPrimary,
    marginTop: 4,
  },
  section: {
    padding: Theme.spacing.md,
    paddingTop: Theme.spacing.lg,
  },
  sectionTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 18,
    color: Colors.textPrimary,
    marginBottom: Theme.spacing.md,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: Theme.borderRadius.lg,
    padding: Theme.spacing.md,
    marginBottom: Theme.spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  unblockButton: {
    borderColor: Colors.success,
  },
  deleteButton: {
    borderColor: Colors.error,
  },
  actionIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Theme.spacing.md,
  },
  actionText: {
    flex: 1,
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 16,
    color: Colors.textPrimary,
  },
  ownProfileText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  infoCard: {
    backgroundColor: Colors.card,
    borderRadius: Theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Theme.spacing.md,
  },
  infoLabel: {
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    color: Colors.textSecondary,
  },
  infoValue: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
    color: Colors.textPrimary,
  },
  infoDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginHorizontal: Theme.spacing.md,
  },
});
