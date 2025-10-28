import React, { useState } from 'react';
import { View, Text, Button, StyleSheet, Alert, Image, TextInput, ActivityIndicator, Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';

export default function ImageResizerScreen() {
  const [originalImage, setOriginalImage] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [resizedImage, setResizedImage] = useState<ImageManipulator.ImageResult | null>(null);
  const [width, setWidth] = useState('');
  const [loading, setLoading] = useState(false);

  const pickImage = async () => {
    // Request permission for media library access
    if (Platform.OS !== 'web') {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Sorry, we need camera roll permissions to make this work!');
        return;
      }
    }

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) {
      setOriginalImage(result.assets[0]);
      setResizedImage(null); // Clear previous results
    }
  };

  const resizeImage = async () => {
    if (!originalImage) {
      Alert.alert('No Image', 'Please select an image to resize.');
      return;
    }
    const newWidth = parseInt(width, 10);
    if (isNaN(newWidth) || newWidth <= 0) {
      Alert.alert('Invalid Width', 'Please enter a valid positive number for the width.');
      return;
    }

    setLoading(true);
    try {
      const manipResult = await ImageManipulator.manipulateAsync(
        originalImage.uri,
        [{ resize: { width: newWidth } }],
        { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG }
      );
      setResizedImage(manipResult);
    } catch (error) {
      console.error('Error resizing image:', error);
      Alert.alert('Error', 'Failed to resize the image.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.description}>
        Select an image and enter a new width to resize it.
      </Text>
      <Button title="Pick an Image" onPress={pickImage} />
      
      {originalImage && (
        <View style={styles.imageContainer}>
          <Text style={styles.imageLabel}>Original Image:</Text>
          <Image source={{ uri: originalImage.uri }} style={styles.image} />
        </View>
      )}

      {originalImage && (
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Enter new width (e.g., 500)"
            keyboardType="numeric"
            value={width}
            onChangeText={setWidth}
          />
          <Button title="Resize Image" onPress={resizeImage} disabled={loading} />
        </View>
      )}

      {loading && <ActivityIndicator size="large" color="#0000ff" style={styles.loader} />}

      {resizedImage && (
        <View style={styles.imageContainer}>
          <Text style={styles.imageLabel}>Resized Image:</Text>
          <Image source={{ uri: resizedImage.uri }} style={styles.image} />
          <Text style={styles.imageDetails}>
            New Dimensions: {resizedImage.width} x {resizedImage.height}
          </Text>
        </View>
      )}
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
  imageContainer: {
    marginTop: 20,
    alignItems: 'center',
  },
  imageLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  image: {
    width: 200,
    height: 200,
    resizeMode: 'contain',
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  inputContainer: {
    marginTop: 20,
    width: '100%',
    alignItems: 'center',
  },
  input: {
    width: '80%',
    height: 40,
    borderColor: 'gray',
    borderWidth: 1,
    borderRadius: 5,
    marginBottom: 10,
    paddingHorizontal: 10,
    textAlign: 'center',
  },
  loader: {
    marginTop: 20,
  },
  imageDetails: {
    marginTop: 10,
    fontSize: 14,
  },
});
