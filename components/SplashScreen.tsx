import React, { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { useSharedValue, withTiming, Easing } from 'react-native-reanimated';
import { ThemedView, ThemedText } from '@/components/Themed';

export default function SplashScreen() {
  const scale = useSharedValue(0.8);
  const opacity = useSharedValue(0);

  useEffect(() => {
    scale.value = withTiming(1, {
      duration: 1000,
      easing: Easing.out(Easing.exp),
    });
    opacity.value = withTiming(1, {
      duration: 1200,
    });
  }, []);

  const animatedStyle = {
    transform: [{ scale: scale }],
    opacity: opacity,
  };

  return (
    <ThemedView style={styles.container}>
      <Animated.View style={[styles.logoContainer, animatedStyle]}>
        <ThemedText style={styles.logo}>FileGenie</ThemedText>
      </Animated.View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    alignItems: 'center',
  },
  logo: {
    fontSize: 60,
    fontWeight: 'bold',
    // A modern, cool gradient would be great here, but that requires more libraries.
    // For now, a clean, themed text color will look sharp.
  },
});
