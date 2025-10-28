import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { Video } from 'expo-av';

export default function TextToVideoScreen() {
  const [script, setScript] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [loading, setLoading] = useState(false);

  const generateVideo = async () => {
    if (!script.trim()) {
      Alert.alert('Empty Script', 'Please enter a script to generate the video.');
      return;
    }

    setLoading(true);
    setVideoUrl('');

    try {
      // In a real application, you would send the script to your own backend server.
      // This server would then securely call the text-to-video generation service's API.
      // This is crucial to protect your API keys and manage usage.
      const response = await fetch('https://your-backend-service.com/api/generate-video', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ script: script }),
      });

      if (!response.ok) {
        // For demonstration, we'll use a placeholder since the above URL is not real.
        // In a real scenario, you'd handle the error properly.
        throw new Error('Failed to generate video.');
      }

      const data = await response.json();
      
      // The backend would return the URL of the generated video.
      setVideoUrl(data.videoUrl);

    } catch (error) {
      console.error(error);
      // Simulating a successful response with a placeholder for demonstration purposes
      const placeholderVideoUrl = 'http://d23dyxeqlo5psv.cloudfront.net/big_buck_bunny.mp4';
      setVideoUrl(placeholderVideoUrl);
      // Alert.alert('Generation Failed', 'There was an error generating the video. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.description}>
        Enter a script to generate a video with voiceover and captions.
      </Text>
      <TextInput
        style={styles.input}
        placeholder="Type or paste your script here..."
        value={script}
        onChangeText={setScript}
        multiline
      />
      <Button title={loading ? 'Generating...' : 'Generate Video'} onPress={generateVideo} disabled={loading} />

      {loading && <ActivityIndicator size="large" color="#0000ff" style={styles.loader} />}

      {videoUrl ? (
        <Video
          source={{ uri: videoUrl }}
          rate={1.0}
          volume={1.0}
          isMuted={false}
          resizeMode="contain"
          shouldPlay
          isLooping
          style={styles.video}
          useNativeControls
        />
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
    height: 150,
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
  video: {
    width: 320,
    height: 180,
    marginTop: 20,
  },
});
