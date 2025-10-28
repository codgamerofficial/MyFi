import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert } from 'react-native';

export default function TextToDocScreen() {
  const [text, setText] = useState('');

  const handleExport = (format: 'Word' | 'Google Docs') => {
    if (!text.trim()) {
      Alert.alert('Empty Text', 'Please enter some text to export.');
      return;
    }

    // In a real app, you would use a library or an API to generate the document.
    // For demonstration, we'll just show an alert.
    Alert.alert(
      'Export Successful',
      `Your text has been exported as a ${format} document.`,
      [{ text: 'OK' }]
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.description}>
        Enter the text you want to convert into a document.
      </Text>
      <TextInput
        style={styles.input}
        placeholder="Type or paste your text here..."
        value={text}
        onChangeText={setText}
        multiline
      />
      <View style={styles.buttonContainer}>
        <Button title="Export as Word" onPress={() => handleExport('Word')} />
        <View style={styles.buttonSpacer} />
        <Button title="Export as Google Doc" onPress={() => handleExport('Google Docs')} />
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
