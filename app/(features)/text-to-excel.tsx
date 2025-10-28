import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert } from 'react-native';

export default function TextToExcelScreen() {
  const [text, setText] = useState('');

  const handleExport = (format: 'Excel' | 'CSV') => {
    if (!text.trim()) {
      Alert.alert('Empty Text', 'Please enter some text to export.');
      return;
    }

    // In a real application, you would use a library like 'react-native-fs' and a
    // CSV or Excel library to generate and save the file. For demonstration, we'll
    // just show an alert.
    Alert.alert(
      'Export Successful',
      `Your text has been exported as a ${format} file.`,
      [{ text: 'OK' }]
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.description}>
        Enter the text you want to convert into an Excel or CSV file. 
        For CSV, use commas to separate values. For Excel, you can use a more complex structure.
      </Text>
      <TextInput
        style={styles.input}
        placeholder="e.g., Name,Age,City\nJohn,30,New York"
        value={text}
        onChangeText={setText}
        multiline
      />
      <View style={styles.buttonContainer}>
        <Button title="Export as Excel" onPress={() => handleExport('Excel')} />
        <View style={styles.buttonSpacer} />
        <Button title="Export as CSV" onPress={() => handleExport('CSV')} />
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
