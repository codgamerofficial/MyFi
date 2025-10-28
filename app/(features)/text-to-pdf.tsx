import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert, Platform } from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

export default function TextToPdfScreen() {
  const [text, setText] = useState('');

  const handleExportPdf = async () => {
    if (!text.trim()) {
      Alert.alert('Empty Text', 'Please enter some text to export.');
      return;
    }

    // Convert the text to a simple HTML structure
    const html = `
      <html>
        <head>
          <style>
            body { font-family: sans-serif; font-size: 16px; }
            p { white-space: pre-wrap; }
          </style>
        </head>
        <body>
          <p>${text.replace(/\n/g, '<br>')}</p>
        </body>
      </html>
    `;

    try {
      if (Platform.OS === 'web') {
        // On web, we can't directly share, so we'll just open a print dialog
        await Print.printAsync({ html });
      } else {
        const { uri } = await Print.printToFileAsync({ html });
        
        if (!(await Sharing.isAvailableAsync())) {
          Alert.alert('Sharing Not Available', 'Sharing is not available on this device.');
          return;
        }

        await Sharing.shareAsync(uri, {
          mimeType: 'application/pdf',
          dialogTitle: 'Share your PDF file',
        });
      }
    } catch (error) {
      console.error('Error generating or sharing PDF:', error);
      Alert.alert('Error', 'Failed to create or share the PDF.');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.description}>
        Enter the text you want to convert into a PDF document.
      </Text>
      <TextInput
        style={styles.input}
        placeholder="Type or paste your text here..."
        value={text}
        onChangeText={setText}
        multiline
      />
      <Button title="Export as PDF" onPress={handleExportPdf} />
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
});
