import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  RefreshControl,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  BookOpen,
  FileText,
  Image as ImageIcon,
  FileType,
  Trash2,
  Plus,
  X,
  ChevronDown,
} from 'lucide-react-native';
import { Colors } from '@/src/constants/colors';
import { Theme } from '@/src/constants/theme';
import { useAdminStore } from '@/src/stores/adminStore';
import { Document, AdminUpload } from '@/src/types';

const CATEGORIES = [
  'Science',
  'History',
  'Math',
  'Literature',
  'Technology',
  'Business',
  'Medicine',
  'Law',
  'General Knowledge',
];

type Tab = 'books' | 'uploads';

function BookCard({
  book,
  onDelete,
}: {
  book: Document;
  onDelete: () => void;
}) {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <View style={styles.contentCard}>
      <View style={styles.contentCardContent}>
        <View style={[styles.contentIcon, { backgroundColor: Colors.primary + '20' }]}>
          <BookOpen color={Colors.primary} size={24} />
        </View>
        <View style={styles.contentInfo}>
          <Text style={styles.contentTitle} numberOfLines={1}>{book.title}</Text>
          <View style={styles.contentMeta}>
            <Text style={styles.contentMetaText}>{book.category}</Text>
            <Text style={styles.contentMetaDot}> • </Text>
            <Text style={styles.contentMetaText}>{formatDate(book.createdAt)}</Text>
          </View>
        </View>
        <Pressable
          style={[styles.deleteButton, { backgroundColor: Colors.error + '20' }]}
          onPress={onDelete}
        >
          <Trash2 color={Colors.error} size={18} />
        </Pressable>
      </View>
    </View>
  );
}

function UploadCard({
  upload,
  onDelete,
}: {
  upload: AdminUpload;
  onDelete: () => void;
}) {
  const getFileIcon = () => {
    switch (upload.fileType) {
      case 'pdf':
        return <FileText color={Colors.error} size={24} />;
      case 'image':
        return <ImageIcon color={Colors.success} size={24} />;
      default:
        return <FileType color={Colors.textSecondary} size={24} />;
    }
  };

  const getFileColor = () => {
    switch (upload.fileType) {
      case 'pdf':
        return Colors.error;
      case 'image':
        return Colors.success;
      default:
        return Colors.textSecondary;
    }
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
    <View style={styles.contentCard}>
      <View style={styles.contentCardContent}>
        <View style={[styles.contentIcon, { backgroundColor: getFileColor() + '20' }]}>
          {getFileIcon()}
        </View>
        <View style={styles.contentInfo}>
          <Text style={styles.contentTitle} numberOfLines={1}>{upload.fileName}</Text>
          <Text style={styles.uploadUser}>
            by {upload.userName || 'Unknown User'}
          </Text>
          <View style={styles.contentMeta}>
            <View
              style={[
                styles.fileTypeBadge,
                { backgroundColor: getFileColor() + '20' },
              ]}
            >
              <Text style={[styles.fileTypeText, { color: getFileColor() }]}>
                {upload.fileType.toUpperCase()}
              </Text>
            </View>
            <Text style={styles.contentMetaText}>{formatDate(upload.createdAt)}</Text>
          </View>
        </View>
        <Pressable
          style={[styles.deleteButton, { backgroundColor: Colors.error + '20' }]}
          onPress={onDelete}
        >
          <Trash2 color={Colors.error} size={18} />
        </Pressable>
      </View>
    </View>
  );
}

export default function ContentScreen() {
  const insets = useSafeAreaInsets();
  const {
    books,
    uploads,
    isLoadingBooks,
    isLoadingUploads,
    fetchBooks,
    fetchUploads,
    deleteBook,
    deleteUpload,
    addBook,
  } = useAdminStore();

  const [activeTab, setActiveTab] = useState<Tab>('books');
  const [showAddBookModal, setShowAddBookModal] = useState(false);
  const [newBook, setNewBook] = useState({
    title: '',
    category: '',
    description: '',
    fileUrl: '',
    extractedText: '',
  });

  const onRefresh = useCallback(() => {
    if (activeTab === 'books') {
      fetchBooks();
    } else {
      fetchUploads();
    }
  }, [activeTab, fetchBooks, fetchUploads]);

  const handleDeleteBook = (bookId: string) => {
    Alert.alert('Delete Book', 'Are you sure you want to delete this book?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteBook(bookId);
        },
      },
    ]);
  };

  const handleDeleteUpload = (uploadId: string) => {
    Alert.alert('Delete Upload', 'Are you sure you want to delete this upload?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteUpload(uploadId);
        },
      },
    ]);
  };

  const handleAddBook = async () => {
    if (!newBook.title || !newBook.category || !newBook.fileUrl || !newBook.extractedText) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    const success = await addBook(newBook);
    if (success) {
      setShowAddBookModal(false);
      setNewBook({
        title: '',
        category: '',
        description: '',
        fileUrl: '',
        extractedText: '',
      });
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Tab Bar */}
      <View style={styles.tabContainer}>
        <Pressable
          style={[styles.tab, activeTab === 'books' && styles.tabActive]}
          onPress={() => setActiveTab('books')}
        >
          <BookOpen
            color={activeTab === 'books' ? Colors.textPrimary : Colors.textSecondary}
            size={20}
          />
          <Text
            style={[styles.tabText, activeTab === 'books' && styles.tabTextActive]}
          >
            Books ({books.length})
          </Text>
        </Pressable>
        <Pressable
          style={[styles.tab, activeTab === 'uploads' && styles.tabActive]}
          onPress={() => setActiveTab('uploads')}
        >
          <FileText
            color={activeTab === 'uploads' ? Colors.textPrimary : Colors.textSecondary}
            size={20}
          />
          <Text
            style={[styles.tabText, activeTab === 'uploads' && styles.tabTextActive]}
          >
            Uploads
          </Text>
        </Pressable>
      </View>

      {/* Content */}
      {activeTab === 'books' ? (
        <FlatList
          data={books}
          keyExtractor={(item) => item._id}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: insets.bottom + 80 },
          ]}
          refreshControl={
            <RefreshControl
              refreshing={isLoadingBooks}
              onRefresh={onRefresh}
              tintColor={Colors.primary}
            />
          }
          ListEmptyComponent={() =>
            !isLoadingBooks ? (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No books in library</Text>
              </View>
            ) : null
          }
          renderItem={({ item }) => (
            <BookCard
              book={item}
              onDelete={() => handleDeleteBook(item._id)}
            />
          )}
        />
      ) : (
        <FlatList
          data={uploads}
          keyExtractor={(item) => item._id}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: insets.bottom + 20 },
          ]}
          refreshControl={
            <RefreshControl
              refreshing={isLoadingUploads}
              onRefresh={onRefresh}
              tintColor={Colors.primary}
            />
          }
          ListEmptyComponent={() =>
            !isLoadingUploads ? (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No uploads found</Text>
              </View>
            ) : null
          }
          renderItem={({ item }) => (
            <UploadCard
              upload={item}
              onDelete={() => handleDeleteUpload(item._id)}
            />
          )}
        />
      )}

      {/* FAB for Books */}
      {activeTab === 'books' && (
        <Pressable
          style={[styles.fab, { bottom: insets.bottom + 20 }]}
          onPress={() => setShowAddBookModal(true)}
        >
          <Plus color={Colors.textPrimary} size={28} />
        </Pressable>
      )}

      {/* Add Book Modal */}
      <Modal
        visible={showAddBookModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowAddBookModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Add New Book</Text>
            <Pressable onPress={() => setShowAddBookModal(false)}>
              <X color={Colors.textPrimary} size={24} />
            </Pressable>
          </View>

          <View style={styles.modalContent}>
            <Text style={styles.inputLabel}>Title *</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter book title"
              placeholderTextColor={Colors.textSecondary}
              value={newBook.title}
              onChangeText={(text) => setNewBook({ ...newBook, title: text })}
            />

            <Text style={styles.inputLabel}>Category *</Text>
            <View style={styles.categoryContainer}>
              {CATEGORIES.map((cat) => (
                <Pressable
                  key={cat}
                  style={[
                    styles.categoryChip,
                    newBook.category === cat && styles.categoryChipActive,
                  ]}
                  onPress={() => setNewBook({ ...newBook, category: cat })}
                >
                  <Text
                    style={[
                      styles.categoryChipText,
                      newBook.category === cat && styles.categoryChipTextActive,
                    ]}
                  >
                    {cat}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.inputLabel}>Description</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Enter book description"
              placeholderTextColor={Colors.textSecondary}
              multiline
              numberOfLines={3}
              value={newBook.description}
              onChangeText={(text) => setNewBook({ ...newBook, description: text })}
            />

            <Text style={styles.inputLabel}>File URL *</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter file URL"
              placeholderTextColor={Colors.textSecondary}
              value={newBook.fileUrl}
              onChangeText={(text) => setNewBook({ ...newBook, fileUrl: text })}
            />

            <Pressable style={styles.addButton} onPress={handleAddBook}>
              <Text style={styles.addButtonText}>Add Book</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  tabContainer: {
    flexDirection: 'row',
    padding: Theme.spacing.md,
    gap: Theme.spacing.sm,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: Theme.borderRadius.lg,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  tabActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  tabText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
    color: Colors.textSecondary,
  },
  tabTextActive: {
    color: Colors.textPrimary,
  },
  listContent: {
    padding: Theme.spacing.md,
  },
  contentCard: {
    backgroundColor: Colors.card,
    borderRadius: Theme.borderRadius.lg,
    marginBottom: Theme.spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  contentCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Theme.spacing.md,
    gap: Theme.spacing.md,
  },
  contentIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contentInfo: {
    flex: 1,
  },
  contentTitle: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 16,
    color: Colors.textPrimary,
  },
  contentMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 8,
  },
  contentMetaText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    color: Colors.textSecondary,
  },
  contentMetaDot: {
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    color: Colors.textSecondary,
  },
  uploadUser: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  fileTypeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  fileTypeText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 10,
    textTransform: 'uppercase',
  },
  deleteButton: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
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
  fab: {
    position: 'absolute',
    right: Theme.spacing.md,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  modalTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 20,
    color: Colors.textPrimary,
  },
  modalContent: {
    padding: Theme.spacing.md,
  },
  inputLabel: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 8,
    marginTop: Theme.spacing.md,
  },
  input: {
    backgroundColor: Colors.card,
    borderRadius: Theme.borderRadius.lg,
    padding: Theme.spacing.md,
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
    color: Colors.textPrimary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  categoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Theme.spacing.sm,
  },
  categoryChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  categoryChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  categoryChipText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    color: Colors.textSecondary,
  },
  categoryChipTextActive: {
    color: Colors.textPrimary,
    fontFamily: 'Inter_600SemiBold',
  },
  addButton: {
    backgroundColor: Colors.primary,
    borderRadius: Theme.borderRadius.lg,
    padding: Theme.spacing.md,
    alignItems: 'center',
    marginTop: Theme.spacing.lg,
  },
  addButtonText: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 16,
    color: Colors.textPrimary,
  },
});
