import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert } from 'react-native';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as XLSX from 'xlsx';
import 'base-64'; // Ensure base-64 is imported

export default function TextToExcelScreen() {
  const [text, setText] = useState('');

  const handleExportCsv = async () => {
    if (!text.trim()) {
      Alert.alert('Empty Text', 'Please enter some text to export.');
      return;
    }

    const fileName = `Exported_${Date.now()}.csv`;
    const filePath = `${FileSystem.cacheDirectory}${fileName}`;

    try {
      await FileSystem.writeAsStringAsync(filePath, text, {
        encoding: FileSystem.EncodingType.UTF8,
      });

      if (!(await Sharing.isAvailableAsync())) {
        Alert.alert('Sharing Not Available', 'Sharing is not available on this device.');
        return;
      }

      await Sharing.shareAsync(filePath, {
        mimeType: 'text/csv',
        dialogTitle: 'Share your CSV file',
      });
    } catch (error) {
      console.error('Error creating or sharing file:', error);
      Alert.alert('Error', 'Failed to create or share the CSV file.');
    }
  };

  const handleExportExcel = async () => {
    if (!text.trim()) {
      Alert.alert('Empty Text', 'Please enter some text to export.');
      return;
    }

    // Parse the text into an array of arrays
    const data = text.split('\n').map(row => row.split(','));

    // Create a new workbook and a new worksheet
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(data);
    XLSX.utils.book_append_sheet(wb, ws, "Sheet1");

    // Write the workbook to a base64 string
    const wbout = XLSX.write(wb, { type: 'base64', bookType: 'xlsx' });
    
    const fileName = `Exported_${Date.now()}.xlsx`;
    const filePath = `${FileSystem.cacheDirectory}${fileName}`;

    try {
      await FileSystem.writeAsStringAsync(filePath, wbout, {
        encoding: FileSystem.EncodingType.Base64,
      });

      if (!(await Sharing.isAvailableAsync())) {
        Alert.alert('Sharing Not Available', 'Sharing is not available on this device.');
        return;
      }

      await Sharing.shareAsync(filePath, {
        mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        dialogTitle: 'Share your Excel file',
      });
    } catch (error) {
      console.error('Error creating or sharing file:', error);
      Alert.alert('Error', 'Failed to create or share the Excel file.');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.description}>
        Enter the text you want to convert into an Excel or CSV file. 
        For CSV, use commas to separate values.
      </Text>
      <TextInput
        style={styles.input}
        placeholder="e.g., Name,Age,City\nJohn,30,New York"
        value={text}
        onChangeText={setText}
        multiline
      />
      <View style={styles.buttonContainer}>
        <Button title="Export as Excel" onPress={handleExportExcel} />
        <View style={styles.buttonSpacer} />
        <Button title="Export as CSV" onPress={handleExportCsv} />
      </View>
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
  input: {
    width: '100%',
    height: 200,
    borderColor: 'gray',
    borderWidth: 1,
    borderRadius: 5,
    marginBottom: 20,
    paddingHorizontal: 10,
    paddingTop: 10,
    textAlignVertical: 'top',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  buttonSpacer: {
    width: 20,
  }
});
