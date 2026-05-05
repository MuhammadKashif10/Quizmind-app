import React from 'react';
import { View, Text, Image, Pressable, StyleSheet } from 'react-native';
import { BookOpen, FileText } from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { Theme } from '../../constants/theme';
import { Document } from '../../types';
import { GradientButton } from '../common/GradientButton';

interface DocumentCardProps {
  document: Document;
  onQuiz: () => void;
  horizontal?: boolean;
}

const categoryColors: Record<string, string> = {
  Science: '#4FC3F7',
  History: '#FFB300',
  Math: '#00C853',
  Literature: '#FF6B00',
  Technology: '#1A73E8',
  Business: '#9C27B0',
  Medicine: '#F44336',
  Law: '#607D8B',
  'General Knowledge': '#00BCD4',
};

export const DocumentCard: React.FC<DocumentCardProps> = ({ document, onQuiz, horizontal = false }) => {
  const catColor = categoryColors[document.category] ?? Colors.primary;

  if (horizontal) {
    return (
      <View style={styles.hCard}>
        {document.cover_url ? (
          <Image source={{ uri: document.cover_url }} style={styles.hCover} resizeMode="cover" />
        ) : (
          <View style={[styles.hCoverPlaceholder, { backgroundColor: catColor + '33' }]}>
            <BookOpen color={catColor} size={32} />
          </View>
        )}
        <View style={styles.hContent}>
          <View style={[styles.badge, { backgroundColor: catColor + '33' }]}>
            <Text style={[styles.badgeText, { color: catColor }]}>{document.category}</Text>
          </View>
          <Text style={styles.hTitle} numberOfLines={2}>{document.title}</Text>
          <Text style={styles.pageCount}>{document.page_count} pages</Text>
          <GradientButton title="Quiz Me" onPress={onQuiz} size="sm" style={styles.hButton} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      {document.cover_url ? (
        <Image source={{ uri: document.cover_url }} style={styles.cover} resizeMode="cover" />
      ) : (
        <View style={[styles.coverPlaceholder, { backgroundColor: catColor + '33' }]}>
          <BookOpen color={catColor} size={40} />
        </View>
      )}
      <View style={styles.content}>
        <View style={[styles.badge, { backgroundColor: catColor + '33' }]}>
          <Text style={[styles.badgeText, { color: catColor }]}>{document.category}</Text>
        </View>
        <Text style={styles.title} numberOfLines={2}>{document.title}</Text>
        <Text style={styles.pageCount}>{document.page_count} pages</Text>
        <GradientButton title="Generate Quiz" onPress={onQuiz} size="sm" style={styles.button} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: Theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    flex: 1,
    margin: 6,
  },
  cover: {
    width: '100%',
    height: 120,
  },
  coverPlaceholder: {
    width: '100%',
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: Theme.spacing.sm,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Theme.borderRadius.full,
    marginBottom: 6,
  },
  badgeText: {
    fontSize: 10,
    fontFamily: 'Poppins_700Bold',
  },
  title: {
    color: Colors.textPrimary,
    fontFamily: 'Poppins_700Bold',
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 4,
  },
  pageCount: {
    color: Colors.textSecondary,
    fontFamily: 'Inter_400Regular',
    fontSize: 11,
    marginBottom: 8,
  },
  button: {
    width: '100%',
  },
  hCard: {
    backgroundColor: Colors.card,
    borderRadius: Theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    width: 200,
    marginRight: Theme.spacing.md,
  },
  hCover: {
    width: '100%',
    height: 100,
  },
  hCoverPlaceholder: {
    width: '100%',
    height: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hContent: {
    padding: Theme.spacing.sm,
  },
  hTitle: {
    color: Colors.textPrimary,
    fontFamily: 'Poppins_700Bold',
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 4,
  },
  hButton: {
    marginTop: 6,
  },
});
