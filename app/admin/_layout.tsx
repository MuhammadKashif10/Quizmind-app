import { useEffect } from 'react';
import { Stack, useRouter } from 'expo-router';
import { View, Text, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { Colors } from '@/src/constants/colors';
import { useAuthStore } from '@/src/stores/authStore';
import { ChevronLeft } from 'lucide-react-native';
import { TouchableOpacity } from 'react-native';
import { apiClient } from '@/src/services/api';

export default function AdminLayout() {
  const router = useRouter();
  const { user, isLoading, logout } = useAuthStore();

  // Set up auth error handler for admin routes
  useEffect(() => {
    apiClient.setAuthErrorHandler(() => {
      logout();
      Alert.alert(
        'Session Expired',
        'Your session has expired or you do not have admin access. Please login again.',
        [{ text: 'OK', onPress: () => router.replace('/(auth)/login') }]
      );
    });
  }, [logout, router]);

  // Redirect non-admin users
  useEffect(() => {
    if (!isLoading && user) {
      if (user.role !== 'admin' && user.role !== 'superadmin') {
        router.replace('/(tabs)/profile');
      }
    }
  }, [user, isLoading, router]);

  // Show loading while checking auth
  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  // If not admin, don't render anything (redirect will happen)
  if (!user || (user.role !== 'admin' && user.role !== 'superadmin')) {
    return null;
  }

  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: Colors.background,
        },
        headerTintColor: Colors.textPrimary,
        headerTitleStyle: {
          fontFamily: 'Poppins_700Bold',
          fontSize: 18,
        },
        headerLeft: () => (
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <ChevronLeft color={Colors.textPrimary} size={28} />
          </TouchableOpacity>
        ),
      }}
    >
      <Stack.Screen
        name="index"
        options={{
          title: 'Admin Dashboard',
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.replace('/(tabs)/profile')} style={styles.backButton}>
              <ChevronLeft color={Colors.textPrimary} size={28} />
            </TouchableOpacity>
          ),
        }}
      />
      <Stack.Screen
        name="users"
        options={{
          title: 'Manage Users',
        }}
      />
      <Stack.Screen
        name="user-detail"
        options={{
          title: 'User Details',
        }}
      />
      <Stack.Screen
        name="content"
        options={{
          title: 'Content Management',
        }}
      />
      <Stack.Screen
        name="quizzes"
        options={{
          title: 'All Quizzes',
        }}
      />
      <Stack.Screen
        name="analytics"
        options={{
          title: 'Analytics',
        }}
      />
    </Stack>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButton: {
    marginLeft: -8,
    padding: 8,
  },
});
