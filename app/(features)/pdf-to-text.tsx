import React, { useState } from 'react';
import { View, Text, Button, StyleSheet, Alert, ScrollView, ActivityIndicator } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { supabase } from '@/lib/supabase';

export default function PdfToTextScreen() {
  const [pdfFile, setPdfFile] = useState<DocumentPicker.DocumentPickerAsset | null>(null);
  const [extractedText, setExtractedText] = useState('');
  const [loading, setLoading] = useState(false);

  const pickPdfFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/pdf',
      });
      if (result.assets && result.assets.length > 0) {
        setPdfFile(result.assets[0]);
        setExtractedText(''); // Clear previous results
      }
    } catch (err) {
      console.log('Error picking document:', err);
      Alert.alert('Error', 'Failed to pick the document.');
    }
  };

  const extractText = async () => {
    if (!pdfFile) {
      Alert.alert('No File Selected', 'Please pick a PDF file to extract text from.');
      return;
    }

    setLoading(true);

    try {
      // Supabase Edge Functions have a size limit for the request body.
      // For larger files, it's better to upload the file to Supabase Storage first,
      // and then pass the file's path to the function.
      const { data, error } = await supabase.functions.invoke('pdf-to-text', {
        // We are not sending the file in the body for now, as the function
        // is just returning a placeholder.
      });

      if (error) {
        throw error;
      }

      setExtractedText(data.extractedText);
    } catch (error) {
      console.error('Error extracting text:', error);
      Alert.alert('Error', 'There was an error extracting text from the PDF.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.description}>
        Select a PDF file to extract its text content.
      </Text>
      <Button title="Pick a PDF File" onPress={pickPdfFile} />
      {pdfFile && (
        <Text style={styles.fileName}>
          Selected file: {pdfFile.name}
        </Text>
      )}
      <View style={styles.extractButton}>
        <Button title="Extract Text" onPress={extractText} disabled={!pdfFile || loading} />
      </View>

      {loading && <ActivityIndicator size="large" color="#0000ff" style={styles.loader} />}

      {extractedText ? (
        <ScrollView style={styles.resultContainer}>
          <Text style={styles.resultText}>{extractedText}</Text>
        </ScrollView>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    alignItems: 'center',
  },
  description: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
  },
  fileName: {
    marginTop: 20,
    fontSize: 14,
    color: '#333',
  },
  extractButton: {
    marginTop: 20,
    marginBottom: 20,
  },
  loader: {
    marginTop: 20,
  },
  resultContainer: {
    marginTop: 10,
    width: '100%',
    height: 300,
    padding: 10,
    backgroundColor: '#f0f0f0',
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  resultText: {
    fontSize: 14,
  },
});
