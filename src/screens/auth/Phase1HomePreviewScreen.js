import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import BrandLogo from '../../components/BrandLogo';
import CustomButton from '../../components/CustomButton';
import ScreenContainer from '../../components/ScreenContainer';
import { USER_ROLES } from '../../constants/config';
import { COLORS, RADIUS, SHADOWS, SPACING, TYPOGRAPHY } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';

/**
 * Temporary authenticated landing view for Phase 1 verification.
 * Will be replaced by the Customer Home Dashboard (Phase 2) and
 * Salon Owner Dashboard (Phase 5).
 */
export default function Phase1HomePreviewScreen() {
  const { user, signOut, resetOnboarding } = useAuth();
  const isOwner = user?.role === USER_ROLES.OWNER;

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <BrandLogo size="sm" />
        <View style={styles.roleBadge}>
          <Text style={styles.roleBadgeText}>
            {isOwner ? 'SALON OWNER' : 'CUSTOMER'}
          </Text>
        </View>
      </View>

      <View style={styles.card}>
        <View style={styles.iconCircle}>
          <Ionicons
            name={isOwner ? 'cut-outline' : 'sparkles-outline'}
            size={26}
            color={COLORS.accent}
          />
        </View>

        <Text style={TYPOGRAPHY.label}>PHASE 1 AUTHENTICATED</Text>
        <Text style={styles.title}>Welcome, {user?.name || 'Guest'}</Text>
        <Text style={styles.subtitle}>
          {isOwner
            ? 'Your Salon Owner session is active. The Salon Owner Dashboard, service/staff setup, and live queue controls arrive in Phase 5.'
            : 'Your Customer session is active. The Customer Home dashboard, salon discovery, and live queue view arrive in Phase 2.'}
        </Text>

        <View style={styles.metaBox}>
          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>Email</Text>
            <Text style={styles.metaValue}>{user?.email}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>Phone</Text>
            <Text style={styles.metaValue}>{user?.phone || 'Not provided'}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>Role</Text>
            <Text style={styles.metaValue}>
              {isOwner ? 'Salon Owner / Manager' : 'Customer'}
            </Text>
          </View>
        </View>

        <View style={styles.actions}>
          <CustomButton
            title="Sign Out"
            onPress={signOut}
            variant="primary"
          />
          <CustomButton
            title="Replay Onboarding"
            onPress={async () => {
              await signOut();
              await resetOnboarding();
            }}
            variant="outline"
          />
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.xxl,
    paddingTop: SPACING.xs,
  },
  roleBadge: {
    backgroundColor: COLORS.accentSoft,
    paddingHorizontal: SPACING.md,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.accentBorder,
  },
  roleBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
    color: COLORS.textPrimary,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  iconCircle: {
    width: 54,
    height: 54,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.base,
  },
  title: {
    ...TYPOGRAPHY.h1,
    marginTop: SPACING.xs,
    marginBottom: SPACING.sm,
  },
  subtitle: {
    ...TYPOGRAPHY.subtitle,
    lineHeight: 22,
    marginBottom: SPACING.xl,
  },
  metaBox: {
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.lg,
    padding: SPACING.base,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.xl,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  metaLabel: {
    ...TYPOGRAPHY.caption,
    fontWeight: '600',
  },
  metaValue: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textPrimary,
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 4,
  },
  actions: {
    gap: SPACING.md,
  },
});
