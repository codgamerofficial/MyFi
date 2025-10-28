import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import FeatureCard from '@/components/FeatureCard';
import { useRouter } from 'expo-router';
import { ThemedView } from '@/components/ThemedView'; // Corrected import
import FloatingShapes from '@/components/FloatingShapes';
import Title3D from '@/components/Title3D';
import { ThemedText } from '@/components/ThemedText'; // Corrected import

export default function GenerateScreen() {
  const router = useRouter();

  const features = [
    {
      title: 'Text-to-Image',
      description: 'Generate AI art with customizable style and size options.',
      icon: 'image-outline',
      onPress: () => router.push('/(features)/text-to-image'),
    },
    {
      title: 'Text-to-Doc',
      description: 'Export text to Word and Google Docs.',
      icon: 'document-text-outline',
      onPress: () => router.push('/(features)/text-to-doc'),
    },
    {
      title: 'Text-to-PDF',
      description: 'Convert text to a PDF file.',
      icon: 'document-outline',
      onPress: () => router.push('/(features)/text-to-pdf'),
    },
    {
      title: 'Text-to-Video',
      description: 'Create AI video from text scripts with voiceover and captions.',
      icon: 'videocam-outline',
      onPress: () => router.push('/(features)/text-to-video'),
    },
    {
      title: 'Text-to-Excel/CSV',
      description: 'Generate Excel and CSV files from text.',
      icon: 'grid-outline',
      onPress: () => router.push('/(features)/text-to-excel'),
    },
  ];

  return (
    <ThemedView style={styles.container}>
      <FloatingShapes />
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Title3D />
        {features.map((feature, index) => (
          <FeatureCard
            key={index}
            title={feature.title}
            description={feature.description}
            icon={feature.icon as any}
            onPress={feature.onPress}
          />
        ))}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    paddingVertical: 30,
    alignItems: 'center',
  },
});
