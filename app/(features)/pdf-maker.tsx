import React, { useState } from 'react';
import { View, Text, Button, StyleSheet, Alert, FlatList, Image, Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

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

  const createPdf = async () => {
    if (images.length === 0) {
      Alert.alert('No Images Selected', 'Please select some images to create a PDF.');
      return;
    }

    // Create an HTML string with all the selected images
    const imageHtml = images.map(image => 
      `<img src="${image.uri}" style="width: 100%; margin-bottom: 20px;" />`
    ).join('');

    const html = `
      <html>
        <head>
          <style>
            @page { margin: 20px; }
            body { font-family: sans-serif; }
          </style>
        </head>
        <body>
          ${imageHtml}
        </body>
      </html>
    `;

    try {
      if (Platform.OS === 'web') {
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
      console.error('Error creating or sharing PDF:', error);
      Alert.alert('Error', 'Failed to create or share the PDF.');
    }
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
