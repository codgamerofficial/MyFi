import React, { useState } from 'react';
import { View, Text, Button, StyleSheet, Alert, ActivityIndicator, Image } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';

export default function PdfToImageScreen() {
  const [pdfFile, setPdfFile] = useState<DocumentPicker.DocumentPickerAsset | null>(null);
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(false);

  const pickPdfFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/pdf',
      });
      if (result.assets && result.assets.length > 0) {
        setPdfFile(result.assets[0]);
        setImageUrl(''); // Clear previous results
      }
    } catch (err) {
      console.log('Error picking document:', err);
      Alert.alert('Error', 'Failed to pick the document.');
    }
  };

  const convertToImage = () => {
    if (!pdfFile) {
      Alert.alert('No File Selected', 'Please pick a PDF file to convert.');
      return;
    }

    setLoading(true);

    // In a real application, you would upload the PDF file to a backend service.
    // This service would use a library (like 'pdf-poppler' or 'imagemagick')
    // to convert the first page (or all pages) of the PDF into an image.
    // For demonstration, we'll simulate this with a timeout and a placeholder image.
    setTimeout(() => {
      const placeholderImageUrl = `https://picsum.photos/seed/${encodeURIComponent(pdfFile.name)}/400/500`;
      setImageUrl(placeholderImageUrl);
      setLoading(false);
    }, 2000);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.description}>
        Select a PDF file to convert its first page into an image.
      </Text>
      <Button title="Pick a PDF File" onPress={pickPdfFile} />
      
      {pdfFile && (
        <Text style={styles.fileName}>
          Selected file: {pdfFile.name}
        </Text>
      )}

      <View style={styles.convertButton}>
        <Button title="Convert to Image" onPress={convertToImage} disabled={!pdfFile || loading} />
      </View>

      {loading && <ActivityIndicator size="large" color="#0000ff" style={styles.loader} />}

      {imageUrl ? (
        <Image source={{ uri: imageUrl }} style={styles.image} />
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
  convertButton: {
    marginTop: 20,
    marginBottom: 20,
  },
  loader: {
    marginTop: 20,
  },
  image: {
    width: 300,
    height: 400,
    marginTop: 10,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#ddd',
    resizeMode: 'contain',
  },
});
