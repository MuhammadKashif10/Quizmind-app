import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import {
  FileText,
  Camera,
  Type,
  ChevronRight,
  CircleCheck as CheckCircle,
  X,
  Image as ImageIcon,
} from 'lucide-react-native';
import Animated, {
  FadeInDown,
  FadeOutUp,
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';

const TOKEN_KEY = 'quizmind_token';

import { Colors } from '@/src/constants/colors';
import { Config } from '@/src/constants/config';
import { Theme } from '@/src/constants/theme';
import { AppHeader } from '@/src/components/common/AppHeader';
import { GradientButton } from '@/src/components/common/GradientButton';
import { useUploadStore } from '@/src/stores/uploadStore';
import { useQuizStore } from '@/src/stores/quizStore';
import { useAuthStore } from '@/src/stores/authStore';
import { useDashboardStore } from '@/src/stores/dashboardStore';
import * as apiService from '@/src/services/apiService';

const API_BASE_URL = Config.apiBaseUrl;

const { width } = Dimensions.get('window');

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function UploadScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuthStore();
  const { setSource } = useQuizStore();
  const uploadStore = useUploadStore();
  const dashboardStore = useDashboardStore();

  const [activeType, setActiveType] = useState<'pdf' | 'image' | 'text' | null>(null);
  const [textInput, setTextInput] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState('');
  const [error, setError] = useState('');
  const [textFocused, setTextFocused] = useState(false);

  const pdfScale = useSharedValue(1);
  const imageScale = useSharedValue(1);
  const textScale = useSharedValue(1);

  const handlePressIn = (scale: SharedValue<number>) => {
    scale.value = withSpring(0.97);
  };

  const handlePressOut = (scale: SharedValue<number>) => {
    scale.value = withSpring(1);
  };

  const handlePdfPick = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/pdf',
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;

      const file = result.assets[0];
      setError('');
      setIsUploading(true);
      setUploadProgress('Uploading PDF...');

      const formData = new FormData();
      formData.append('file', {
        uri: file.uri,
        name: file.name,
        type: 'application/pdf',
      } as any);

      setTimeout(() => setUploadProgress('Extracting text...'), 1000);

      const response = await apiService.createUploadFormData(formData);

      setUploadProgress('Ready!');
      uploadStore.setUploadData({
        uploadId: response.uploadId,
        fileName: file.name,
        fileType: 'pdf',
        fileUrl: response.fileUrl,
        extractedText: response.extractedText,
        wordCount: response.extractedText.split(/\s+/).filter(Boolean).length,
      });
      dashboardStore.addRecentUpload({
        uploadId: response.uploadId,
        fileName: file.name,
        fileType: 'pdf',
        wordCount: response.extractedText.split(/\s+/).filter(Boolean).length,
        createdAt: new Date(),
      });
      setActiveType('pdf');

      setTimeout(() => setIsUploading(false), 800);
    } catch (e: any) {
      setError(e.message || 'Failed to upload PDF');
      setIsUploading(false);
    }
  };

  const launchImagePicker = async (isCamera: boolean) => {
    try {
      const permissionResult = isCamera
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (permissionResult.status !== 'granted') {
        setError(`Permission to access ${isCamera ? 'camera' : 'gallery'} was denied`);
        return;
      }

      const result = isCamera
        ? await ImagePicker.launchCameraAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            quality: 0.8,
          })
        : await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            quality: 0.8,
          });

      if (result.canceled) return;

      const asset = result.assets[0];
      setError('');
      setIsUploading(true);
      setUploadProgress('Uploading image...');

      const formData = new FormData();
      formData.append('file', {
        uri: asset.uri,
        name: 'image.jpg',
        type: 'image/jpeg',
      } as any);

      setTimeout(() => setUploadProgress('Running OCR...'), 1000);
      const response = await apiService.createImageUploadFormData(formData);

      setUploadProgress('Text extracted!');
      uploadStore.setUploadData({
        uploadId: response.uploadId,
        fileName: 'image.jpg',
        fileType: 'image',
        fileUrl: response.fileUrl,
        extractedText: response.extractedText,
        wordCount: response.extractedText.split(/\s+/).filter(Boolean).length,
      });
      dashboardStore.addRecentUpload({
        uploadId: response.uploadId,
        fileName: 'image.jpg',
        fileType: 'image',
        wordCount: response.extractedText.split(/\s+/).filter(Boolean).length,
        createdAt: new Date(),
      });
      setActiveType('image');

      setTimeout(() => setIsUploading(false), 800);
    } catch (e: any) {
      setError(e.message || 'Failed to upload image');
      setIsUploading(false);
    }
  };

  const handleImagePick = async () => {
    Alert.alert('Upload Image', 'Choose a source', [
      { text: '📷 Take Photo', onPress: () => launchImagePicker(true) },
      { text: '🖼️ Choose from Gallery', onPress: () => launchImagePicker(false) },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const handleTextSubmit = async () => {
    if (!textInput || textInput.trim().length < 50) {
      setError('Please add at least 50 characters');
      return;
    }

    uploadStore.setUploading(true);

    try {
      setError('');
      setIsUploading(true);
      setUploadProgress('Processing text...');

      const token = await AsyncStorage.getItem(TOKEN_KEY);

      const response = await fetch(`${API_BASE_URL}/upload/text`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          text: textInput.trim(),
          title: 'Pasted Text',
        }),
      });

      const result = await response.json();

      console.log('Text upload result:', result);
      console.log('uploadStore state:', useUploadStore.getState());

      if (result.success && result.data) {
        uploadStore.setUploadData({
          uploadId: result.data.uploadId,
          fileName: result.data.fileName,
          fileType: 'text',
          fileUrl: '',
          extractedText: result.data.extractedText,
          wordCount: result.data.wordCount,
        });
        dashboardStore.addRecentUpload({
          uploadId: result.data.uploadId,
          fileName: result.data.fileName,
          fileType: 'text',
          wordCount: result.data.wordCount,
          createdAt: new Date(),
        });
        setActiveType('text');
        setIsUploading(false);
      } else {
        uploadStore.setError(result.message || 'Upload failed');
        setError(result.message || 'Upload failed');
        setIsUploading(false);
      }
    } catch (error: any) {
      console.error('Text upload error:', error);
      uploadStore.setError('Network error');
      setError('Network error. Check connection.');
      setIsUploading(false);
    }
  };

  const handleClear = () => {
    uploadStore.clearUpload();
    setActiveType(null);
    setTextInput('');
    setError('');
  };

  const handleGenerateQuiz = () => {
    if (!uploadStore.uploadId) {
      setError('No content found. Please re-upload.');
      return;
    }

    setSource(
      uploadStore.fileName || 'My Upload',
      uploadStore.extractedText,
      'upload',
      undefined,
      uploadStore.uploadId
    );

    router.push({
      pathname: '/quiz-config',
      params: {
        uploadId: uploadStore.uploadId,
        sourceType: 'upload',
        fileName: uploadStore.fileName,
      },
    });
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return '2.4 MB';
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(1)} MB`;
  };

  const getWordCount = (text: string) => {
    return text
      .trim()
      .split(/\s+/)
      .filter((w) => w.length > 0).length;
  };

  const showError = (message: string) => {
    setError(message);
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: Colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <AppHeader title="Upload Content" showBack />

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: uploadStore.uploadId ? 120 : insets.bottom + 24 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.subtitle}>Choose how to add your content</Text>

        <AnimatedPressable
          style={[
            styles.optionCard,
            activeType === 'pdf' && styles.optionCardActive,
            useAnimatedStyle(() => ({ transform: [{ scale: pdfScale.value }] })),
          ]}
          onPressIn={() => handlePressIn(pdfScale)}
          onPressOut={() => handlePressOut(pdfScale)}
          onPress={handlePdfPick}
          disabled={isUploading}
        >
          <View style={[styles.cardIcon, { backgroundColor: Colors.error + '18' }]}>
            <FileText color={Colors.error} size={28} />
          </View>
          <View style={styles.cardText}>
            <Text style={styles.cardTitle}>Upload PDF</Text>
            <Text style={styles.cardSubtitle}>Select a PDF file from your device</Text>
          </View>
          {activeType === 'pdf' ? (
            <CheckCircle color={Colors.success} size={22} />
          ) : (
            <ChevronRight color={Colors.textSecondary} size={22} />
          )}
        </AnimatedPressable>

        <AnimatedPressable
          style={[
            styles.optionCard,
            activeType === 'image' && styles.optionCardActive,
            useAnimatedStyle(() => ({ transform: [{ scale: imageScale.value }] })),
          ]}
          onPressIn={() => handlePressIn(imageScale)}
          onPressOut={() => handlePressOut(imageScale)}
          onPress={handleImagePick}
          disabled={isUploading}
        >
          <View style={[styles.cardIcon, { backgroundColor: Colors.highlight + '18' }]}>
            <Camera color={Colors.highlight} size={28} />
          </View>
          <View style={styles.cardText}>
            <Text style={styles.cardTitle}>Photo of Notes</Text>
            <Text style={styles.cardSubtitle}>Camera or gallery image of notes</Text>
          </View>
          {activeType === 'image' ? (
            <CheckCircle color={Colors.success} size={22} />
          ) : (
            <ChevronRight color={Colors.textSecondary} size={22} />
          )}
        </AnimatedPressable>

        <AnimatedPressable
          style={[
            styles.optionCard,
            activeType === 'text' && styles.optionCardActive,
            useAnimatedStyle(() => ({ transform: [{ scale: textScale.value }] })),
          ]}
          onPressIn={() => handlePressIn(textScale)}
          onPressOut={() => handlePressOut(textScale)}
          onPress={() => setActiveType('text')}
          disabled={isUploading}
        >
          <View style={[styles.cardIcon, { backgroundColor: Colors.accent + '18' }]}>
            <Type color={Colors.accent} size={28} />
          </View>
          <View style={styles.cardText}>
            <Text style={styles.cardTitle}>Paste Text</Text>
            <Text style={styles.cardSubtitle}>Directly paste any text content</Text>
          </View>
          {activeType === 'text' ? (
            <CheckCircle color={Colors.success} size={22} />
          ) : (
            <ChevronRight color={Colors.textSecondary} size={22} />
          )}
        </AnimatedPressable>

        {isUploading && (
          <Animated.View entering={FadeInDown} exiting={FadeOutUp} style={styles.processingBox}>
            <ActivityIndicator color={Colors.primary} />
            <Text style={styles.processingText}>{uploadProgress}</Text>
          </Animated.View>
        )}

        {activeType === 'text' && !uploadStore.uploadId && (
          <Animated.View entering={FadeInDown} style={styles.textSection}>
            <Text style={styles.inputLabel}>Paste your content below (min 50 chars)</Text>
            <View style={[styles.textInputWrapper, textFocused && styles.textInputFocused]}>
              <TextInput
                style={styles.textArea}
                placeholder="Paste any article, notes, or text content here..."
                placeholderTextColor={Colors.textSecondary}
                value={textInput}
                onChangeText={(t) => {
                  setTextInput(t);
                  if (error) setError('');
                }}
                multiline
                numberOfLines={8}
                textAlignVertical="top"
                onFocus={() => setTextFocused(true)}
                onBlur={() => setTextFocused(false)}
              />
            </View>
            <View style={styles.textStats}>
              <Text style={styles.charCount}>
                {textInput.length} chars • {getWordCount(textInput)} words
              </Text>
              <GradientButton
                title="Process Text"
                onPress={handleTextSubmit}
                size="sm"
                disabled={textInput.length < 50}
              />
            </View>
          </Animated.View>
        )}

        {uploadStore.uploadId && uploadStore.fileType === 'pdf' && (
          <Animated.View entering={FadeInDown} style={styles.previewCard}>
            <View style={styles.previewHeader}>
              <View style={styles.previewHeaderLeft}>
                <FileText color={Colors.error} size={20} />
                <View>
                  <Text style={styles.previewFileName} numberOfLines={1}>
                    {uploadStore.fileName}
                  </Text>
                  <Text style={styles.previewFileSize}>{formatFileSize()}</Text>
                </View>
              </View>
              <Pressable onPress={handleClear} style={styles.clearBtn}>
                <X color={Colors.textSecondary} size={20} />
              </Pressable>
            </View>
            <View style={styles.divider} />
            <Text style={styles.previewExtractedText} numberOfLines={3}>
              {uploadStore.extractedText.substring(0, 150)}...
            </Text>
          </Animated.View>
        )}

        {uploadStore.uploadId && uploadStore.fileType === 'image' && (
          <Animated.View entering={FadeInDown} style={styles.previewCard}>
            <View style={styles.previewHeader}>
              <View style={styles.previewHeaderLeft}>
                <ImageIcon color={Colors.highlight} size={20} />
                <View>
                  <Text style={styles.previewFileName} numberOfLines={1}>
                    {uploadStore.fileName}
                  </Text>
                  <Text style={styles.previewFileSize}>
                    ~{getWordCount(uploadStore.extractedText)} words extracted ✅
                  </Text>
                </View>
              </View>
              <Pressable onPress={handleClear} style={styles.clearBtn}>
                <X color={Colors.textSecondary} size={20} />
              </Pressable>
            </View>
            <View style={styles.divider} />
            <Text style={styles.previewExtractedText} numberOfLines={3}>
              {uploadStore.extractedText.substring(0, 150)}...
            </Text>
          </Animated.View>
        )}

        {uploadStore.isSuccess && uploadStore.fileType === 'text' && (
          <View style={styles.previewCard}>
            <View style={styles.previewHeader}>
              <View style={styles.previewIconBox}>
                <FileText color="#FF6B00" size={24} />
              </View>
              <View style={styles.previewInfo}>
                <Text style={styles.previewFileName}>
                  {uploadStore.fileName}
                </Text>
                <Text style={styles.previewMeta}>
                  {uploadStore.wordCount} words • {uploadStore.extractedText.length} chars
                </Text>
              </View>
              <Pressable onPress={handleClear}>
                <X color="#A8B8CC" size={20} />
              </Pressable>
            </View>

            <View style={styles.previewDivider} />

            <Text style={styles.previewLabel}>
              Content Preview:
            </Text>
            <Text style={styles.previewText}>
              {uploadStore.extractedText.slice(0, 150)}
              {uploadStore.extractedText.length > 150 ? '...' : ''}
            </Text>

            <View style={styles.successBadge}>
              <CheckCircle color="#00C853" size={14} />
              <Text style={styles.successText}>
                Ready to generate quiz!
              </Text>
            </View>
          </View>
        )}

        {!!error && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}
      </ScrollView>

      {uploadStore.isSuccess && (
        <View style={styles.generateButtonContainer}>
          <Pressable
            style={styles.generateButton}
            onPress={handleGenerateQuiz}
          >
            <LinearGradient
              colors={['#1A73E8', '#FF6B00']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.generateGradient}
            >
              <Text style={styles.generateText}>
                Generate Quiz →
              </Text>
            </LinearGradient>
          </Pressable>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: Theme.spacing.md,
  },
  subtitle: {
    fontFamily: 'Inter_400Regular',
    fontSize: Theme.fontSize.md,
    color: Colors.textSecondary,
    marginBottom: Theme.spacing.lg,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: Theme.borderRadius.lg,
    padding: Theme.spacing.md,
    marginBottom: Theme.spacing.sm,
    borderWidth: 1.5,
    borderColor: Colors.border,
    gap: Theme.spacing.md,
  },
  optionCardActive: {
    borderColor: Colors.accent,
    backgroundColor: Colors.accent + '10',
  },
  cardIcon: {
    width: 56,
    height: 56,
    borderRadius: Theme.borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardText: {
    flex: 1,
  },
  cardTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 15,
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  cardSubtitle: {
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    color: Colors.textSecondary,
  },
  processingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Theme.spacing.sm,
    backgroundColor: '#0F1C2E',
    padding: Theme.spacing.md,
    borderRadius: Theme.borderRadius.md,
    marginVertical: Theme.spacing.sm,
    borderWidth: 1,
    borderColor: '#1A73E8',
  },
  processingText: {
    color: Colors.textSecondary,
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
  },
  textSection: {
    marginTop: Theme.spacing.md,
  },
  inputLabel: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: 8,
  },
  textInputWrapper: {
    backgroundColor: Colors.surface,
    borderRadius: Theme.borderRadius.md,
    borderWidth: 1.5,
    borderColor: Colors.border,
    padding: Theme.spacing.md,
  },
  textInputFocused: {
    borderColor: Colors.primary,
  },
  textArea: {
    color: Colors.textPrimary,
    fontFamily: 'Inter_400Regular',
    fontSize: Theme.fontSize.md,
    minHeight: 160,
    lineHeight: 22,
  },
  textStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  charCount: {
    color: Colors.textSecondary,
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
  },
  previewCard: {
    backgroundColor: '#0F1C2E',
    borderWidth: 1,
    borderColor: '#00C853',
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginTop: 16,
  },
  previewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  previewHeaderLeft: {
    flexDirection: 'row',
    gap: 12,
    flex: 1,
  },
  previewIconBox: {
    width: 44,
    height: 44,
    backgroundColor: '#162338',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewInfo: {
    flex: 1,
  },
  previewFileName: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  previewFileSize: {
    color: '#A8B8CC',
    fontSize: 12,
    marginTop: 2,
  },
  previewMeta: {
    color: '#A8B8CC',
    fontSize: 12,
    marginTop: 2,
  },
  previewDivider: {
    height: 1,
    backgroundColor: '#1E3A5F',
    marginVertical: 12,
  },
  previewLabel: {
    color: '#A8B8CC',
    fontSize: 12,
    marginBottom: 6,
  },
  previewText: {
    color: '#FFFFFF',
    fontSize: 13,
    lineHeight: 20,
    fontStyle: 'italic',
  },
  successBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
    backgroundColor: '#00C85320',
    padding: 8,
    borderRadius: 8,
  },
  successText: {
    color: '#00C853',
    fontSize: 13,
    fontWeight: '600',
  },
  clearBtn: {
    padding: 4,
  },
  divider: {
    height: 1,
    backgroundColor: '#1A73E844',
    marginVertical: 12,
  },
  previewExtractedText: {
    color: Colors.textSecondary,
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    fontStyle: 'italic',
    lineHeight: 18,
  },
  errorBox: {
    backgroundColor: Colors.error + '22',
    borderRadius: Theme.borderRadius.sm,
    padding: Theme.spacing.sm,
    marginVertical: Theme.spacing.sm,
    borderWidth: 1,
    borderColor: Colors.error + '44',
  },
  errorText: {
    color: Colors.error,
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
  },
  generateButtonContainer: {
    position: 'absolute',
    bottom: 24,
    left: 20,
    right: 20,
  },
  generateButton: {
    shadowColor: '#FF6B00',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 8,
  },
  generateGradient: {
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  generateText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
});
