import React from 'react';
import {
  Modal,
  Platform,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { MOBILE_FRAME_WIDTH } from './MobileStageWrapper';

/**
 * Confinement-aware Modal:
 * On native mobile devices renders standard Modal. On desktop web browsers,
 * centers modal overlays strictly inside the 430px mobile frame instead of
 * stretching across the full 1920px viewport.
 */
export default function MobileModal({
  visible,
  transparent = true,
  animationType = 'fade',
  onRequestClose,
  children,
}) {
  const { width, height } = useWindowDimensions();
  const isDesktopWeb = Platform.OS === 'web' && width > 540;
  const frameHeight = Math.min(Math.max(height - 28, 720), 896);

  return (
    <Modal
      visible={visible}
      transparent={transparent}
      animationType={animationType}
      onRequestClose={onRequestClose}
    >
      {isDesktopWeb ? (
        <View style={styles.desktopBackdrop}>
          <View
            style={[
              styles.desktopPhoneFrame,
              { width: MOBILE_FRAME_WIDTH, height: frameHeight },
            ]}
          >
            {children}
          </View>
        </View>
      ) : (
        children
      )}
    </Modal>
  );
}

const styles = StyleSheet.create({
  desktopBackdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(3, 5, 10, 0.55)',
    paddingVertical: 14,
  },
  desktopPhoneFrame: {
    borderRadius: 35,
    overflow: 'hidden',
  },
});
