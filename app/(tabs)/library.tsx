import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TextInput,
  Pressable, RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Search, BookOpen } from 'lucide-react-native';
import { Colors } from '@/src/constants/colors';
import { Theme } from '@/src/constants/theme';
import { Config } from '@/src/constants/config';
import { Document } from '@/src/types';
import { DocumentCard } from '@/src/components/cards/DocumentCard';
import { CardShimmer } from '@/src/components/common/LoadingShimmer';
import { EmptyState } from '@/src/components/common/EmptyState';
import { getDocuments } from '@/src/services/apiService';
import { useQuizStore } from '@/src/stores/quizStore';

export default function LibraryScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { setSource, setSelectedDocument } = useQuizStore();

  const [documents, setDocuments] = useState<Document[]>([]);
  const [filtered, setFiltered] = useState<Document[]>([]);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);

  const loadDocuments = useCallback(async () => {
    try {
      const docs = await getDocuments();
      setDocuments(docs);
      setFiltered(docs);
    } catch (e) {
      console.warn('Failed to load documents', e);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { loadDocuments(); }, []);

  useEffect(() => {
    let result = documents;
    if (search) {
      result = result.filter((d) =>
        d.title.toLowerCase().includes(search.toLowerCase()) ||
        d.description?.toLowerCase().includes(search.toLowerCase())
      );
    }
    if (activeCategory !== 'All') {
      result = result.filter((d) => d.category === activeCategory);
    }
    setFiltered(result);
  }, [search, activeCategory, documents]);

  const handleQuiz = (doc: Document) => {
    setSelectedDocument(doc);
    setSource(doc.title, doc.extractedText ?? doc.content ?? '', 'document', doc._id);
    router.push('/quiz-config');
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.topBar}>
        <Text style={styles.title}>Library</Text>
        <View style={[styles.searchBar, searchFocused && styles.searchFocused]}>
          <Search color={searchFocused ? Colors.primary : Colors.textSecondary} size={16} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search documents..."
            placeholderTextColor={Colors.textSecondary}
            value={search}
            onChangeText={setSearch}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
          />
        </View>
      </View>

      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={['All', ...Config.categories.filter((c) => c !== 'All')]}
        keyExtractor={(item) => item}
        contentContainerStyle={styles.catList}
        style={styles.catBar}
        renderItem={({ item }) => (
          <Pressable
            style={[styles.chip, item === activeCategory && styles.chipActive]}
            onPress={() => setActiveCategory(item)}
          >
            <Text style={[styles.chipText, item === activeCategory && styles.chipTextActive]}>
              {item}
            </Text>
          </Pressable>
        )}
      />

      {isLoading ? (
        <FlatList
          numColumns={2}
          data={[1, 2, 3, 4]}
          keyExtractor={(item) => String(item)}
          contentContainerStyle={styles.grid}
          renderItem={() => (
            <View style={{ flex: 1, margin: 6 }}>
              <CardShimmer />
            </View>
          )}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<BookOpen color={Colors.textSecondary} size={36} />}
          title="No Documents Found"
          subtitle="Try a different search or category"
        />
      ) : (
        <FlatList
          numColumns={2}
          data={filtered}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.grid}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadDocuments(); }} tintColor={Colors.accent} />
          }
          renderItem={({ item }) => (
            <DocumentCard document={item} onQuiz={() => handleQuiz(item)} />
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
  topBar: {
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
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Theme.borderRadius.md,
    paddingHorizontal: Theme.spacing.md,
    gap: Theme.spacing.sm,
    borderWidth: 1.5,
    borderColor: Colors.border,
    height: 44,
  },
  searchFocused: {
    borderColor: Colors.primary,
  },
  searchInput: {
    flex: 1,
    color: Colors.textPrimary,
    fontFamily: 'Inter_400Regular',
    fontSize: Theme.fontSize.md,
  },
  catBar: {
    maxHeight: 52,
  },
  catList: {
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: Theme.spacing.sm,
    gap: Theme.spacing.sm,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: Theme.borderRadius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipActive: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  chipText: {
    color: Colors.textSecondary,
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
  },
  chipTextActive: {
    color: Colors.textPrimary,
    fontFamily: 'Inter_600SemiBold',
  },
  grid: {
    paddingHorizontal: Theme.spacing.sm,
    paddingBottom: 80,
  },
});
