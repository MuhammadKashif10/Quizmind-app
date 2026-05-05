import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Pressable, Switch, Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Bell, Moon, Globe, Trash2, Star, Share2, Shield, FileText,
  LogOut, ChevronRight,
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '@/src/constants/colors';
import { Theme } from '@/src/constants/theme';
import { useAuth } from '@/src/hooks/useAuth';
import { useAuthStore } from '@/src/stores/authStore';
import { useProgressStore } from '@/src/stores/progressStore';
interface SettingItem {
  Icon: React.ComponentType<{ color: string; size: number }>;
  label: string;
  right: React.ReactNode;
  onPress: (() => void) | undefined;
  color?: string;
}

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { signOut } = useAuth();
  const { user } = useAuthStore();
  const { stats } = useProgressStore();

  const [notificationsOn, setNotificationsOn] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const getInitials = () => {
    if (!user?.name) return '?';
    return user.name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2);
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await signOut();
      router.replace('/(auth)/login');
    } catch (e) {
      console.warn('Logout failed', e);
    } finally {
      setIsLoggingOut(false);
    }
  };

  const settingsGroups: { label: string; items: SettingItem[] }[] = [
    {
      label: 'Preferences',
      items: [
        {
          Icon: Bell,
          label: 'Notifications',
          right: <Switch value={notificationsOn} onValueChange={setNotificationsOn} trackColor={{ false: Colors.border, true: Colors.accent }} thumbColor={Colors.textPrimary} />,
          onPress: undefined,
        },
        {
          Icon: Moon,
          label: 'Dark Mode',
          right: <Switch value={true} onValueChange={() => {}} trackColor={{ false: Colors.border, true: Colors.accent }} thumbColor={Colors.textPrimary} />,
          onPress: undefined,
        },
        {
          Icon: Globe,
          label: 'Language',
          right: <Text style={styles.settingValue}>English</Text>,
          onPress: () => {},
        },
      ],
    },
    {
      label: 'App',
      items: [
        {
          Icon: Trash2,
          label: 'Clear History',
          right: <ChevronRight color={Colors.textSecondary} size={18} />,
          onPress: () => {},
          color: Colors.error,
        },
        {
          Icon: Star,
          label: 'Rate QuizMind AI',
          right: <ChevronRight color={Colors.textSecondary} size={18} />,
          onPress: () => {},
        },
        {
          Icon: Share2,
          label: 'Share App',
          right: <ChevronRight color={Colors.textSecondary} size={18} />,
          onPress: () => {},
        },
      ],
    },
    {
      label: 'Legal',
      items: [
        {
          Icon: Shield,
          label: 'Privacy Policy',
          right: <ChevronRight color={Colors.textSecondary} size={18} />,
          onPress: () => {},
        },
        {
          Icon: FileText,
          label: 'Terms of Service',
          right: <ChevronRight color={Colors.textSecondary} size={18} />,
          onPress: () => {},
        },
      ],
    },
  ];

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 80 }]}
      >
        <View style={styles.profileSection}>
          <View style={styles.avatarWrap}>
            {user?.avatar ? (
              <Image source={{ uri: user.avatar }} style={styles.avatarImg} />
            ) : (
              <Text style={styles.avatarText}>{getInitials()}</Text>
            )}
          </View>
          <Text style={styles.name}>{user?.name ?? 'QuizMind User'}</Text>
          <Text style={styles.email}>{user?.email ?? ''}</Text>
        </View>

        <View style={styles.statsRow}>
          {[
            { val: stats.totalQuizzes, lbl: 'Quizzes' },
            { val: `${stats.averageScore}%`, lbl: 'Avg Score' },
            { val: `${stats.currentStreak}🔥`, lbl: 'Streak' },
          ].map((item, i) => (
            <View key={i} style={styles.statItem}>
              <Text style={styles.statVal}>{item.val}</Text>
              <Text style={styles.statLbl}>{item.lbl}</Text>
            </View>
          ))}
        </View>

        {/* Admin Panel Button - Only shown for admins */}
        {(user?.role === 'admin' || user?.role === 'superadmin') && (
          <Pressable onPress={() => router.push('/admin')}>
            <LinearGradient
              colors={[Colors.gradientStart, Colors.gradientEnd]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.adminPanelCard}
            >
              <View style={styles.adminPanelContent}>
                <View style={styles.adminPanelIcon}>
                  <Shield color={Colors.textPrimary} size={24} />
                </View>
                <View style={styles.adminPanelText}>
                  <Text style={styles.adminPanelTitle}>Admin Panel</Text>
                  <Text style={styles.adminPanelSubtitle}>Manage users & content</Text>
                </View>
                <ChevronRight color={Colors.textPrimary} size={20} />
              </View>
            </LinearGradient>
          </Pressable>
        )}

        {settingsGroups.map((group) => (
          <View key={group.label} style={styles.groupSection}>
            <Text style={styles.groupLabel}>{group.label}</Text>
            <View style={styles.groupCard}>
              {group.items.map((item, i) => (
                <Pressable
                  key={item.label}
                  style={[styles.settingRow, i < group.items.length - 1 && styles.settingRowBorder]}
                  onPress={item.onPress}
                  disabled={!item.onPress}
                >
                  <View style={[styles.settingIcon, { backgroundColor: (item.color ?? Colors.primary) + '22' }]}>
                    <item.Icon color={item.color ?? Colors.textSecondary} size={18} />
                  </View>
                  <Text style={[styles.settingLabel, item.color ? { color: item.color } : {}]}>
                    {item.label}
                  </Text>
                  {item.right}
                </Pressable>
              ))}
            </View>
          </View>
        ))}

        <Pressable
          style={styles.logoutBtn}
          onPress={handleLogout}
          disabled={isLoggingOut}
        >
          <LogOut color={Colors.error} size={18} />
          <Text style={styles.logoutText}>{isLoggingOut ? 'Logging out...' : 'Log Out'}</Text>
        </Pressable>

        <Text style={styles.version}>QuizMind AI v1.0.0</Text>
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
  profileSection: {
    alignItems: 'center',
    paddingVertical: Theme.spacing.xl,
  },
  avatarWrap: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: Colors.accent,
    marginBottom: Theme.spacing.md,
    overflow: 'hidden',
  },
  avatarImg: {
    width: '100%',
    height: '100%',
  },
  avatarText: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 28,
    color: Colors.textPrimary,
  },
  name: {
    fontFamily: 'Poppins_700Bold',
    fontSize: Theme.fontSize.xl,
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  email: {
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    color: Colors.textSecondary,
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: Colors.card,
    borderRadius: Theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Theme.spacing.lg,
    overflow: 'hidden',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Theme.spacing.md,
    borderRightWidth: 1,
    borderRightColor: Colors.border,
  },
  statVal: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 20,
    color: Colors.textPrimary,
  },
  statLbl: {
    fontFamily: 'Inter_400Regular',
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  adminPanelCard: {
    borderRadius: Theme.borderRadius.lg,
    marginBottom: Theme.spacing.lg,
    overflow: 'hidden',
  },
  adminPanelContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Theme.spacing.md,
    gap: Theme.spacing.md,
  },
  adminPanelIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  adminPanelText: {
    flex: 1,
  },
  adminPanelTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 16,
    color: Colors.textPrimary,
  },
  adminPanelSubtitle: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 2,
  },
  groupSection: {
    marginBottom: Theme.spacing.md,
  },
  groupLabel: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
    paddingLeft: 4,
  },
  groupCard: {
    backgroundColor: Colors.card,
    borderRadius: Theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: 14,
    gap: Theme.spacing.md,
  },
  settingRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  settingIcon: {
    width: 36,
    height: 36,
    borderRadius: Theme.borderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingLabel: {
    flex: 1,
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
    color: Colors.textPrimary,
  },
  settingValue: {
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    color: Colors.textSecondary,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Theme.spacing.sm,
    paddingVertical: 16,
    borderRadius: Theme.borderRadius.lg,
    borderWidth: 1.5,
    borderColor: Colors.error,
    marginTop: Theme.spacing.sm,
    marginBottom: Theme.spacing.md,
  },
  logoutText: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 15,
    color: Colors.error,
  },
  version: {
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Theme.spacing.sm,
  },
});
