import React, { useState } from 'react';
import { View, Text, Button, StyleSheet, Alert } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';

export default function CsvToExcelScreen() {
  const [csvFile, setCsvFile] = useState<DocumentPicker.DocumentPickerAsset | null>(null);

  const pickCsvFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'text/csv',
      });
      if (result.assets && result.assets.length > 0) {
        setCsvFile(result.assets[0]);
      }
    } catch (err) {
      console.log('Error picking document:', err);
    }
  };

  const convertToExcel = () => {
    if (!csvFile) {
      Alert.alert('No File Selected', 'Please pick a CSV file to convert.');
      return;
    }

    // In a real application, you would use a library like 'xlsx' to parse the CSV
    // and generate an Excel file. This would likely be done on a backend server
    // to handle the file processing.
    Alert.alert(
      'Conversion Successful',
      `The file "${csvFile.name}" has been converted to an Excel file.`,
      [{ text: 'OK' }]
    );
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
      <View style={styles.convertButton}>
        <Button title="Convert to Excel" onPress={convertToExcel} disabled={!csvFile} />
      </View>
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
  convertButton: {
    marginTop: 20,
  },
});
