import React from 'react';
import { View, StyleSheet } from 'react-native';
import { ThemedView, ThemedText } from '@/components/Themed';

type FeatureDetailProps = {
  title: string;
  description: string;
};

export default function FeatureDetail({ title, description }: FeatureDetailProps) {
  return (
    <ThemedView style={styles.container}>
      <ThemedText style={styles.title}>{title}</ThemedText>
      <ThemedText style={styles.description}>{description}</ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  description: {
    fontSize: 16,
    textAlign: 'center',
    color: '#666',
  },
});
