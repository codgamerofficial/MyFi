import { Stack } from 'expo-router';

export default function FeaturesLayout() {
  return (
    <Stack>
      <Stack.Screen name="text-to-image" options={{ title: 'Text to Image' }} />
      <Stack.Screen name="text-to-doc" options={{ title: 'Text to Doc' }} />
      <Stack.Screen name="text-to-pdf" options={{ title: 'Text to PDF' }} />
      <Stack.Screen name="text-to-video" options={{ title: 'Text to Video' }} />
      <Stack.Screen name="text-to-excel" options={{ title: 'Text to Excel/CSV' }} />
      <Stack.Screen name="csv-to-excel" options={{ title: 'CSV to Excel' }} />
      <Stack.Screen name="pdf-to-text" options={{ title: 'PDF to Text' }} />
      <Stack.Screen name="pdf-to-doc" options={{ title: 'PDF to Doc' }} />
      <Stack.Screen name="pdf-to-image" options={{ title: 'PDF to Image' }} />
      <Stack.Screen name="image-resizer" options={{ title: 'Image Resizer' }} />
      <Stack.Screen name="pdf-maker" options={{ title: 'PDF Maker' }} />
      <Stack.Screen name="ppt-maker" options={{ title: 'PowerPoint/PPT Maker' }} />
    </Stack>
  );
}
