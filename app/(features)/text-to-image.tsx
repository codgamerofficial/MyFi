import React, { useState } from 'react';
import { View, Text, TextInput, Button, Image, StyleSheet, ActivityIndicator, Keyboard } from 'react-native';

export default function TextToImageScreen() {
  const [prompt, setPrompt] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(false);

  const generateImage = async () => {
    if (!prompt) return;

    Keyboard.dismiss();
    setLoading(true);
    setImageUrl('');

    // Simulate API call to a text-to-image service
    // In a real app, you would make a network request to a service like DALL-E or Stable Diffusion
    setTimeout(() => {
      const-placeholderImageUrl = `https://picsum.photos/seed/${encodeURIComponent(prompt)}/400/400`;
      setImageUrl(placeholderImageUrl);
      setLoading(false);
    }, 2000);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.description}>
        Enter a prompt to generate an image.
      </Text>
      <TextInput
        style={styles.input}
        placeholder="e.g., A cat sitting on a rainbow"
        value={prompt}
        onChangeText={setPrompt}
      />
      <Button title={loading ? 'Generating...' : 'Generate Image'} onPress={generateImage} disabled={loading} />
      
      {loading && <ActivityIndicator size="large" color="#0000ff" style={styles.loader} />}

      {imageUrl ? (
        <Image source={{ uri: imageUrl }} style={styles.image} />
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
    height: 40,
    borderColor: 'gray',
    borderWidth: 1,
    borderRadius: 5,
    marginBottom: 20,
    paddingHorizontal: 10,
  },
  loader: {
    marginTop: 20,
  },
  image: {
    width: 300,
    height: 300,
    marginTop: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ddd',
  },
});
