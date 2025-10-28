import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert } from 'react-native';
import { supabase } from '@/lib/supabase';
import * as Linking from 'expo-linking';

export default function PptMakerScreen() {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [pptUrl, setPptUrl] = useState('');

  const createPpt = async () => {
    if (!text.trim()) {
      Alert.alert('Empty Content', 'Please enter some content for the presentation.');
      return;
    }

    setLoading(true);
    setPptUrl('');

    try {
      const { data, error } = await supabase.functions.invoke('create-ppt', {
        body: { text },
      });

      if (error) {
        throw error;
      }

      setPptUrl(data.publicUrl);
      Alert.alert('Success', 'Your presentation is ready to download.');

    } catch (error) {
      console.error('Error creating presentation:', error);
      Alert.alert('Error', 'There was an error creating your presentation.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.description}>
        Enter the content for your presentation. You can use Markdown for formatting, and separate slides with '---'.
      </Text>
      <TextInput
        style={styles.input}
        placeholder="e.g., Slide 1 Title\n- Bullet point 1\n---\nSlide 2 Title\nContent for slide 2"
        value={text}
        onChangeText={setText}
        multiline
      />
      <Button title={loading ? 'Creating...' : 'Create PowerPoint'} onPress={createPpt} disabled={loading} />

      {pptUrl ? (
        <View style={styles.downloadButton}>
          <Button title="Open Presentation" onPress={() => Linking.openURL(pptUrl)} />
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
    height: 300,
    borderColor: 'gray',
    borderWidth: 1,
    borderRadius: 5,
    marginBottom: 20,
    paddingHorizontal: 10,
    paddingTop: 10,
    textAlignVertical: 'top',
  },
  downloadButton: {
    marginTop: 20,
  },
});
