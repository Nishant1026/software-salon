import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { COLORS, SPACING, TYPOGRAPHY } from '../constants/theme';
import BrandLogo from './BrandLogo';

export default function LoadingState({
  message = 'Preparing your experience...',
  showBrand = false,
}) {
  return (
    <View style={styles.container}>
      {showBrand ? (
        <View style={styles.brandSpacer}>
          <BrandLogo size="lg" showTagline />
        </View>
      ) : null}
      <ActivityIndicator size="large" color={COLORS.accent} />
      {message ? <Text style={styles.message}>{message}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  brandSpacer: {
    marginBottom: SPACING.xxl,
  },
  message: {
    ...TYPOGRAPHY.bodySmall,
    marginTop: SPACING.base,
    textAlign: 'center',
  },
});
