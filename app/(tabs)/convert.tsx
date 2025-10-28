import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import FeatureCard from '@/components/FeatureCard';
import { useRouter } from 'expo-router';
import { ThemedView } from '@/components/ThemedView'; // Corrected import
import FloatingShapes from '@/components/FloatingShapes';
import Title3D from '@/components/Title3D';
import { ThemedText } from '@/components/ThemedText'; // Corrected import

export default function ConvertScreen() {
  const router = useRouter();

  const features = [
    {
      title: 'CSV to Excel',
      description: 'Convert CSV files to Excel files.',
      icon: 'swap-horizontal-outline',
      onPress: () => router.push('/(features)/csv-to-excel'),
    },
    {
      title: 'PDF to Text',
      description: 'Extract text from a PDF file.',
      icon: 'text-outline',
      onPress: () => router.push('/(features)/pdf-to-text'),
    },
    {
      title: 'PDF to Doc',
      description: 'Convert a PDF to an editable Word or Google Doc.',
      icon: 'document-outline',
      onPress: () => router.push('/(features)/pdf-to-doc'),
    },
    {
      title: 'PDF to Image',
      description: 'Convert a PDF to a high-resolution image.',
      icon: 'image-outline',
      onPress: () => router.push('/(features)/pdf-to-image'),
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
