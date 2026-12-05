import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AmbientBackdrop from './AmbientBackdrop';
import { COLORS, LAYOUT, SPACING } from '../constants/theme';

export default function ScreenContainer({
  children,
  scroll = true,
  edges = ['top', 'bottom'],
  backgroundColor = COLORS.background,
  withBackdrop = true,
  contentContainerStyle,
  style,
}) {
  const innerContent = scroll ? (
    <ScrollView
      contentContainerStyle={[styles.scrollContent, contentContainerStyle]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.centeredFrame}>{children}</View>
    </ScrollView>
  ) : (
    <View style={[styles.staticContent, contentContainerStyle]}>
      <View style={[styles.centeredFrame, styles.flex1]}>{children}</View>
    </View>
  );

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor }, style]} edges={edges}>
      {withBackdrop ? <AmbientBackdrop variant="subtle" /> : null}
      <KeyboardAvoidingView
        style={styles.flex1}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {innerContent}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  flex1: {
    flex: 1,
    zIndex: 2,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.base,
  },
  staticContent: {
    flex: 1,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.base,
  },
  centeredFrame: {
    width: '100%',
    maxWidth: LAYOUT.maxContentWidth,
    alignSelf: 'center',
  },
});
