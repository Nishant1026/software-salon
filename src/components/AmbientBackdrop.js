import React from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

/**
 * Seamless multi-stop midnight obsidian to deep sapphire gradient backdrop.
 * Zero hard-edged circles or SVG stacking artifacts across Web and Android.
 */
export default function AmbientBackdrop({ variant = 'subtle' }) {
  const isSplash = variant === 'splash';

  return (
    <View style={styles.container} pointerEvents="none">
      <LinearGradient
        colors={
          isSplash
            ? ['#0D1D42', '#080D1B', '#060911']
            : ['#0B152E', '#070B14', '#060911']
        }
        start={{ x: 0.2, y: 0 }}
        end={{ x: 0.8, y: 1 }}
        locations={[0, 0.44, 1]}
        style={StyleSheet.absoluteFillObject}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 0,
    backgroundColor: '#060911',
  },
});
