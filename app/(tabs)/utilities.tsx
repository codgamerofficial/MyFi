import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import FeatureCard from '@/components/FeatureCard';
import { useRouter } from 'expo-router';
import { ThemedView } from '@/components/ThemedView'; // Corrected import
import FloatingShapes from '@/components/FloatingShapes';
import Title3D from '@/components/Title3D';
import { ThemedText } from '@/components/ThemedText'; // Corrected import

export default function UtilitiesScreen() {
  const router = useRouter();

  const features = [
    {
      title: 'Image Resizer',
      description: 'Resize images with minimal quality loss.',
      icon: 'resize-outline',
      onPress: () => router.push('/(features)/image-resizer'),
    },
    {
      title: 'PDF Maker',
      description: 'Combine/upload files, use templates, and add watermarks to create a PDF.',
      icon: 'document-outline',
      onPress: () => router.push('/(features)/pdf-maker'),
    },
    {
      title: 'PowerPoint/PPT Maker',
      description: 'Create slides from plain text, images, or outlines.',
      icon: 'easel-outline',
      onPress: () => router.push('/(features)/ppt-maker'),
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
