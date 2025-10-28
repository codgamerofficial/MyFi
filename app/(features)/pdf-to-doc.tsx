import React, { useState } from 'react';
import { View, Text, Button, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';

export default function PdfToDocScreen() {
  const [pdfFile, setPdfFile] = useState<DocumentPicker.DocumentPickerAsset | null>(null);
  const [loading, setLoading] = useState(false);

  const pickPdfFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/pdf',
      });
      if (result.assets && result.assets.length > 0) {
        setPdfFile(result.assets[0]);
      }
    } catch (err) {
      console.log('Error picking document:', err);
      Alert.alert('Error', 'Failed to pick the document.');
    }
  };

  const handleConvertToDoc = (format: 'Word' | 'Google Docs') => {
    if (!pdfFile) {
      Alert.alert('No File Selected', 'Please pick a PDF file to convert.');
      return;
    }

    setLoading(true);

    // In a real application, you would upload the PDF file to a backend service.
    // This service would use a powerful library or a cloud API (like Adobe PDF Services or Google's Document AI)
    // to perform the complex task of converting the PDF into an editable document.
    // For demonstration, we'll simulate this process.
    setTimeout(() => {
      setLoading(false);
      Alert.alert(
        'Conversion Successful',
        `"${pdfFile.name}" has been converted to a ${format} document.`,
        [{ text: 'OK' }]
      );
    }, 2000);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.description}>
        Select a PDF file to convert into an editable Word or Google Doc.
      </Text>
      <Button title="Pick a PDF File" onPress={pickPdfFile} />
      
      {pdfFile && (
        <Text style={styles.fileName}>
          Selected file: {pdfFile.name}
        </Text>
      )}

      {loading && <ActivityIndicator size="large" color="#0000ff" style={styles.loader} />}

      {pdfFile && !loading && (
        <View style={styles.buttonContainer}>
          <Button title="Convert to Word" onPress={() => handleConvertToDoc('Word')} />
          <View style={styles.buttonSpacer} />
          <Button title="Convert to Google Doc" onPress={() => handleConvertToDoc('Google Docs')} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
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
  loader: {
    marginTop: 20,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 30,
    width: '100%',
  },
  buttonSpacer: {
    width: 20,
  },
});
