import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { supabase } from '@/lib/supabase';
import * as Linking from 'expo-linking';

export default function TextToDocScreen() {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [docUrl, setDocUrl] = useState('');

  const handleExport = async (format: 'Word' | 'Google Docs') => {
    if (!text.trim()) {
      Alert.alert('Empty Text', 'Please enter some text to export.');
      return;
    }

    setLoading(true);
    setDocUrl('');

    try {
      const { data, error } = await supabase.functions.invoke('text-to-doc', {
        body: { text, format },
      });

      if (error) {
        throw error;
      }

      setDocUrl(data.publicUrl);
      Alert.alert('Success', `Your ${format} document has been created and is ready to download.`);

    } catch (error) {
      console.error('Error creating document:', error);
      Alert.alert('Error', 'There was an error creating your document.');
    } finally {
      setLoading(false);
    }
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

      {loading && <ActivityIndicator size="large" color="#0000ff" style={styles.loader} />}

      {!loading && (
        <View style={styles.buttonContainer}>
          <Button title="Export as Word" onPress={() => handleExport('Word')} />
          <View style={styles.buttonSpacer} />
          <Button title="Export as Google Doc" onPress={() => handleExport('Google Docs')} />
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
  loader: {
    marginTop: 20,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  buttonSpacer: {
    width: 20,
  },
  downloadButton: {
    marginTop: 20,
  }
});
