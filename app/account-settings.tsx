import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors } from '@/constants/theme';
import { MOCK_TRUCKS, useApp } from '@/context/AppContext';

// ──────────────────────────────────────────────
// Sub-components
// ──────────────────────────────────────────────

function SectionLabel({ title }: { title: string }) {
  return <Text style={styles.sectionLabel}>{title}</Text>;
}

function SettingsRow({
  icon,
  label,
  value,
  onPress,
  rightElement,
  destructive,
}: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  value?: string;
  onPress?: () => void;
  rightElement?: React.ReactNode;
  destructive?: boolean;
}) {
  return (
    <TouchableOpacity
      style={styles.row}
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
      disabled={!onPress && !rightElement}>
      <View style={styles.rowLeft}>
        <View style={[styles.rowIcon, destructive && styles.rowIconDestructive]}>
          <Ionicons
            name={icon}
            size={18}
            color={destructive ? Colors.error : Colors.primaryDark}
          />
        </View>
        <Text style={[styles.rowLabel, destructive && styles.rowLabelDestructive]}>{label}</Text>
      </View>
      <View style={styles.rowRight}>
        {value ? <Text style={styles.rowValue}>{value}</Text> : null}
        {rightElement ?? (onPress ? (
          <Ionicons name="chevron-forward" size={16} color={Colors.textLight} />
        ) : null)}
      </View>
    </TouchableOpacity>
  );
}

// ──────────────────────────────────────────────
// Screen
// ──────────────────────────────────────────────

export default function AccountSettingsScreen() {
  const router = useRouter();
  const { clearTracking } = useApp();

  const [dischargeNotifs, setDischargeNotifs] = useState(true);
  const [trackingAlerts, setTrackingAlerts] = useState(true);
  const [locationBg, setLocationBg] = useState(true);
  const [promotions, setPromotions] = useState(false);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} hitSlop={10}>
          <Ionicons name="chevron-back" size={22} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>

        {/* Notifications */}
        <SectionLabel title="Notifications" />
        <View style={styles.card}>
          <SettingsRow
            icon="notifications-outline"
            label="Discharge Notifications"
            rightElement={
              <Switch
                value={dischargeNotifs}
                onValueChange={setDischargeNotifs}
                trackColor={{ false: Colors.border, true: Colors.primary }}
                thumbColor={Colors.white}
              />
            }
          />
          <View style={styles.cardDivider} />
          <SettingsRow
            icon="alert-circle-outline"
            label="Tracking Alerts"
            rightElement={
              <Switch
                value={trackingAlerts}
                onValueChange={setTrackingAlerts}
                trackColor={{ false: Colors.border, true: Colors.primary }}
                thumbColor={Colors.white}
              />
            }
          />
          <View style={styles.cardDivider} />
          <SettingsRow
            icon="pricetag-outline"
            label="Promotions & Rewards"
            rightElement={
              <Switch
                value={promotions}
                onValueChange={setPromotions}
                trackColor={{ false: Colors.border, true: Colors.primary }}
                thumbColor={Colors.white}
              />
            }
          />
        </View>

        {/* Privacy */}
        <SectionLabel title="Privacy & Location" />
        <View style={styles.card}>
          <SettingsRow
            icon="location-outline"
            label="Background Location"
            rightElement={
              <Switch
                value={locationBg}
                onValueChange={setLocationBg}
                trackColor={{ false: Colors.border, true: Colors.primary }}
                thumbColor={Colors.white}
              />
            }
          />
        </View>

        {/* About */}
        <SectionLabel title="About" />
        <View style={styles.card}>
          <SettingsRow
            icon="information-circle-outline"
            label="About CleanFlow"
            value="v1.0.0"
            onPress={() =>
              Alert.alert(
                'CleanFlow v1.0.0',
                'CleanFlow helps Aruba residents track their septic water from pickup to AWSS plant — keeping Aruba clean! 🌊',
              )
            }
          />
          <View style={styles.cardDivider} />
          <SettingsRow
            icon="shield-checkmark-outline"
            label="How Verification Works"
            onPress={() =>
              Alert.alert(
                'Verified Trucks',
                'All septic trucks listed in CleanFlow are verified by AWSS (Aruba Water & Sanitation). Each truck carries a unique QR code that you can scan to start tracking.',
              )
            }
          />
          <View style={styles.cardDivider} />
          <SettingsRow
            icon="globe-outline"
            label="AWSS Plants"
            value="3 plants"
            onPress={() =>
              Alert.alert(
                'AWSS Plants',
                '• AWSS Plant Noord\n• AWSS Plant San Nicolas\n• AWSS Plant Oranjestad\n\nAll trucks discharge only at these certified facilities.',
              )
            }
          />
        </View>

        {/* Data */}
        <SectionLabel title="Data" />
        <View style={styles.card}>
          <SettingsRow
            icon="trash-outline"
            label="Clear Active Tracking"
            destructive
            onPress={() =>
              Alert.alert('Clear tracking?', 'This will remove the current tracking session.', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Clear', style: 'destructive', onPress: clearTracking },
              ])
            }
          />
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

// ──────────────────────────────────────────────
// Styles
// ──────────────────────────────────────────────

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
    backgroundColor: Colors.white,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.text,
  },

  scroll: { flex: 1 },
  content: { paddingBottom: 16 },

  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginHorizontal: 20,
    marginTop: 24,
    marginBottom: 8,
  },

  card: {
    backgroundColor: Colors.card,
    borderRadius: 18,
    marginHorizontal: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
    overflow: 'hidden',
  },
  cardDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.border,
    marginLeft: 56,
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    paddingHorizontal: 14,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  rowIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: Colors.primaryUltraLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowIconDestructive: {
    backgroundColor: '#FEE8E8',
  },
  rowLabel: {
    fontSize: 15,
    fontWeight: '500',
    color: Colors.text,
    flex: 1,
  },
  rowLabelDestructive: {
    color: Colors.error,
  },
  rowRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  rowValue: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
});
