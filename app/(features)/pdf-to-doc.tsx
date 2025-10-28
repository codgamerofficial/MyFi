import React, { useState } from 'react';
import { View, Text, Button, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { supabase } from '@/lib/supabase';
import * as Linking from 'expo-linking';
import { decode } from 'base64-arraybuffer';
import * as FileSystem from 'expo-file-system';

export default function PdfToDocScreen() {
  const [pdfFile, setPdfFile] = useState<DocumentPicker.DocumentPickerAsset | null>(null);
  const [loading, setLoading] = useState(false);
  const [docUrl, setDocUrl] = useState('');

  const pickPdfFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/pdf',
      });
      if (result.assets && result.assets.length > 0) {
        setPdfFile(result.assets[0]);
        setDocUrl(''); // Clear previous results
      }
    } catch (err) {
      console.log('Error picking document:', err);
      Alert.alert('Error', 'Failed to pick the document.');
    }
  };

  const handleConvertToDoc = async (format: 'Word' | 'Google Docs') => {
    if (!pdfFile) {
      Alert.alert('No File Selected', 'Please pick a PDF file to convert.');
      return;
    }

    setLoading(true);
    setDocUrl('');

    try {
      // 1. Upload the selected PDF to Supabase Storage
      const fileContent = await FileSystem.readAsStringAsync(pdfFile.uri, {
        encoding: FileSystem.EncodingType.Base64,
      });
      
      const filePath = `uploads/${pdfFile.name}`;
      
      const { error: uploadError } = await supabase.storage
        .from('documents') // Note: Using the 'documents' bucket for simplicity
        .upload(filePath, decode(fileContent), {
          contentType: 'application/pdf',
          upsert: true, // Overwrite file if it exists
        });

      if (uploadError) {
        throw uploadError;
      }

      // 2. Call the Edge Function with the path to the uploaded file
      const { data, error: functionError } = await supabase.functions.invoke('pdf-to-doc', {
        body: { filePath, format },
      });

      if (functionError) {
        throw functionError;
      }

      setDocUrl(data.publicUrl);
      Alert.alert('Success', `Your document is ready to download.`);

    } catch (error) {
      console.error('Error converting document:', error);
      Alert.alert('Error', 'There was an error converting your document.');
    } finally {
      setLoading(false);
    }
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

      {docUrl ? (
        <View style={styles.downloadButton}>
          <Button title="Open Document" onPress={() => Linking.openURL(docUrl)} />
        </View>
      ) : null}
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
  downloadButton: {
    marginTop: 20,
  },
});
