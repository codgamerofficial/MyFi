import React, { useState } from 'react';
import { View, Text, Button, StyleSheet, Alert, ScrollView, ActivityIndicator } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';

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

  const extractText = () => {
    if (!pdfFile) {
      Alert.alert('No File Selected', 'Please pick a PDF file to extract text from.');
      return;
    }

    setLoading(true);

    // In a real application, you would send the PDF file to a backend service.
    // This service would use a library (like PDF.js or a cloud AI service like Gemini)
    // to parse the PDF and extract the text content.
    // For demonstration, we'll simulate this process.
    setTimeout(() => {
      const simulatedText = `This is simulated extracted text from "${pdfFile.name}".\n\nIn a real application, this would be the actual content of the PDF file. The extraction process would involve reading the PDF file, parsing its contents, and then returning the text found within the document. This can be a complex task, as PDFs can contain various elements like images, tables, and different text encodings.`;
      setExtractedText(simulatedText);
      setLoading(false);
    }, 2000);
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
