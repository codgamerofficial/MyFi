import React, { useState } from 'react';
import { View, Text, Button, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { supabase } from '@/lib/supabase';
import * as Linking from 'expo-linking';
import { decode } from 'base64-arraybuffer';
import * as FileSystem from 'expo-file-system';

export default function CsvToExcelScreen() {
  const [csvFile, setCsvFile] = useState<DocumentPicker.DocumentPickerAsset | null>(null);
  const [loading, setLoading] = useState(false);
  const [excelUrl, setExcelUrl] = useState('');

  const pickCsvFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'text/csv',
      });
      if (result.assets && result.assets.length > 0) {
        setCsvFile(result.assets[0]);
        setExcelUrl(''); // Clear previous results
      }
    } catch (err) {
      console.log('Error picking document:', err);
      Alert.alert('Error', 'Failed to pick the document.');
    }
  };

  const convertToExcel = async () => {
    if (!csvFile) {
      Alert.alert('No File Selected', 'Please pick a CSV file to convert.');
      return;
    }

    setLoading(true);
    setExcelUrl('');

    try {
      // 1. Upload the selected CSV to Supabase Storage
      const fileContent = await FileSystem.readAsStringAsync(csvFile.uri, {
        encoding: FileSystem.EncodingType.Base64,
      });
      
      const filePath = `uploads/${csvFile.name}`;
      
      const { error: uploadError } = await supabase.storage
        .from('documents')
        .upload(filePath, decode(fileContent), {
          contentType: 'text/csv',
          upsert: true,
        });

      if (uploadError) {
        throw uploadError;
      }

      // 2. Call the Edge Function with the path to the uploaded file
      const { data, error: functionError } = await supabase.functions.invoke('csv-to-excel', {
        body: { filePath },
      });

      if (functionError) {
        throw functionError;
      }

      setExcelUrl(data.publicUrl);
      Alert.alert('Success', `Your Excel file is ready to download.`);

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
        Select a CSV file to convert to an Excel file.
      </Text>
      <Button title="Pick a CSV File" onPress={pickCsvFile} />
      
      {csvFile && (
        <Text style={styles.fileName}>
          Selected file: {csvFile.name}
        </Text>
      )}

      {loading && <ActivityIndicator size="large" color="#0000ff" style={styles.loader} />}

      {csvFile && !loading && (
        <View style={styles.convertButton}>
          <Button title="Convert to Excel" onPress={convertToExcel} />
        </View>
      )}

      {excelUrl ? (
        <View style={styles.downloadButton}>
          <Button title="Open Excel File" onPress={() => Linking.openURL(excelUrl)} />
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
  convertButton: {
    marginTop: 20,
  },
  downloadButton:. {
    marginTop: 20,
  },
});
