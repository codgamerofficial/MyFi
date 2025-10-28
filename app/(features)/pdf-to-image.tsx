import React, { useState } from 'react';
import { View, Text, Button, StyleSheet, Alert, ActivityIndicator, Image } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { supabase } from '@/lib/supabase';
import { decode } from 'base64-arraybuffer';
import * as FileSystem from 'expo-file-system';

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

  const convertToImage = async () => {
    if (!pdfFile) {
      Alert.alert('No File Selected', 'Please pick a PDF file to convert.');
      return;
    }

    setLoading(true);
    setImageUrl('');

    try {
      // 1. Upload the selected PDF to Supabase Storage
      const fileContent = await FileSystem.readAsStringAsync(pdfFile.uri, {
        encoding: FileSystem.EncodingType.Base64,
      });
      
      const filePath = `uploads/${pdfFile.name}`;
      
      const { error: uploadError } = await supabase.storage
        .from('documents')
        .upload(filePath, decode(fileContent), {
          contentType: 'application/pdf',
          upsert: true,
        });

      if (uploadError) {
        throw uploadError;
      }

      // 2. Call the Edge Function with the path to the uploaded file
      const { data, error: functionError } = await supabase.functions.invoke('pdf-to-image', {
        body: { filePath },
      });

      if (functionError) {
        throw functionError;
      }

      setImageUrl(data.imageUrl);

    } catch (error) {
      console.error('Error converting file:', error);
      Alert.alert('Error', 'There was an error converting your file.');
    } finally {
      setLoading(false);
    }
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
