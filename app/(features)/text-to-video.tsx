import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert } from 'react-native';
import { Video } from 'expo-av';
import { supabase } from '@/lib/supabase';
import { RealtimeChannel } from '@supabase/supabase-js';

export default function TextToVideoScreen() {
  const [script, setScript] = useState('');
  const [jobId, setJobId] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');

  let channel: RealtimeChannel | undefined;

  useEffect(() => {
    if (jobId) {
      // Subscribe to changes in the video_jobs table for this job
      channel = supabase
        .channel(`video_jobs:${jobId}`)
        .on(
          'postgres_changes',
          { event: 'UPDATE', schema: 'public', table: 'video_jobs', filter: `id=eq.${jobId}` },
          (payload) => {
            const newStatus = payload.new.status;
            setStatus(newStatus);
            if (newStatus === 'completed') {
              setVideoUrl(payload.new.video_url);
              setLoading(false);
              setJobId('');
              channel?.unsubscribe();
            }
          }
        )
        .subscribe();
    }

    return () => {
      channel?.unsubscribe();
    };
  }, [jobId]);

  const generateVideo = async () => {
    if (!script.trim()) {
      Alert.alert('Empty Script', 'Please enter a script.');
      return;
    }

    setLoading(true);
    setVideoUrl('');
    setStatus('Starting...');

    try {
      const { data, error } = await supabase.functions.invoke('text-to-video', {
        body: { script },
      });

      if (error) throw error;
      
      setJobId(data.jobId);
      setStatus('Generating video... this may take a minute.');

    } catch (error) {
      console.error('Error generating video:', error);
      Alert.alert('Error', 'There was an error starting the video generation.');
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.description}>
        Enter a script to generate a video.
      </Text>
      <TextInput
        style={styles.input}
        placeholder="e.g., A futuristic city with flying cars"
        value={script}
        onChangeText={setScript}
        multiline
      />
      <Button title={loading ? 'Generating...' : 'Generate Video'} onPress={generateVideo} disabled={loading} />

      {loading && (
        <View style={styles.statusContainer}>
          <Text style={styles.statusText}>{status}</Text>
        </View>
      )}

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
  statusContainer: {
    marginTop: 20,
  },
  statusText: {
    fontSize: 16,
    color: 'gray',
  },
  video: {
    width: 320,
    height: 180,
    marginTop: 20,
  },
});
