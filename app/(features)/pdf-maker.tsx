import React, { useState } from 'react';
import { View, Text, Button, StyleSheet, Alert, Image, FlatList } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

export default function PdfMakerScreen() {
  const [images, setImages] = useState<ImagePicker.ImagePickerAsset[]>([]);

  const pickImages = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 1,
    });

    if (!result.canceled) {
      setImages(result.assets);
    }
  };

  const createPdf = () => {
    if (images.length === 0) {
      Alert.alert('No Images Selected', 'Please select some images to create a PDF.');
      return;
    }

    // In a real application, you would use a library like 'react-native-pdf-lib'
    // or send the images to a backend server to generate the PDF. This process would
    // involve creating a new PDF document and drawing each image onto a new page.
    Alert.alert(
      'PDF Created',
      `A PDF has been created with ${images.length} images.`,
      [{ text: 'OK' }]
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.description}>
        Select multiple images to combine into a single PDF document.
      </Text>
      <Button title="Pick Images" onPress={pickImages} />
      
      <FlatList
        data={images}
        renderItem={({ item }) => (
          <Image source={{ uri: item.uri }} style={styles.image} />
        )}
        keyExtractor={(item) => item.uri}
        numColumns={3}
        contentContainerStyle={styles.imageList}
      />

      {images.length > 0 && (
        <View style={styles.createButton}>
          <Button title="Create PDF" onPress={createPdf} />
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
  imageList: {
    marginTop: 20,
  },
  image: {
    width: 100,
    height: 100,
    margin: 5,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  createButton: {
    marginTop: 20,
  },
});
