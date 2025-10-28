import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import FeatureCard from '@/components/FeatureCard';
import { useRouter } from 'expo-router';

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
    <ScrollView contentContainerStyle={styles.container}>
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
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingVertical: 20,
    alignItems: 'center',
  },
});
