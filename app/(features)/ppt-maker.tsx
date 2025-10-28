import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert } from 'react-native';

export default function PptMakerScreen() {
  const [text, setText] = useState('');

  const createPpt = () => {
    if (!text.trim()) {
      Alert.alert('Empty Content', 'Please enter some content for the presentation.');
      return;
    }

    // In a real application, generating a PowerPoint file on the client-side is very complex.
    // You would typically send the text content to a backend server. This server would
    // use a library like 'pptxgenjs' (for Node.js) to construct the presentation slides
    // and then send the file back to the client for download.
    Alert.alert(
      'PPT Created',
      'Your presentation has been created.',
      [{ text: 'OK' }]
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.description}>
        Enter the content for your presentation. You can use Markdown for formatting, and separate slides with '---'.
      </Text>
      <TextInput
        style={styles.input}
        placeholder="e.g., # Slide 1 Title\n- Bullet point 1\n---\n# Slide 2 Title\nContent for slide 2"
        value={text}
        onChangeText={setText}
        multiline
      />
      <Button title="Create PowerPoint" onPress={createPpt} />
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
    height: 300,
    borderColor: 'gray',
    borderWidth: 1,
    borderRadius: 5,
    marginBottom: 20,
    paddingHorizontal: 10,
    paddingTop: 10,
    textAlignVertical: 'top',
  },
});
