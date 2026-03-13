import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ScreenHeader } from '@/components/wave-header';
import { Colors } from '@/constants/theme';
import { useApp } from '@/context/AppContext';

// ──────────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────────

function getInitials(name: string): string {
  return name
    .split(' ')
    .map(w => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function pointsToTier(points: number): { tier: string; color: string } {
  if (points >= 500) return { tier: 'Gold', color: '#F5A623' };
  if (points >= 200) return { tier: 'Silver', color: '#9B9B9B' };
  return { tier: 'Bronze', color: '#C47B42' };
}

// ──────────────────────────────────────────────
// Login / Register form (shown when not logged in)
// ──────────────────────────────────────────────

function LoginForm() {
  const { saveProfile } = useApp();
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [emailError, setEmailError] = useState('');

  const isValidEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

  const handleSave = () => {
    if (!isValidEmail(email)) {
      setEmailError('Please enter a valid email address.');
      return;
    }
    if (!name.trim()) {
      Alert.alert('Name required', 'Please enter your name.');
      return;
    }
    setEmailError('');
    saveProfile(email.trim().toLowerCase(), name.trim());
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {/* Hero */}
      <View style={styles.loginHero}>
        <View style={styles.loginIconCircle}>
          <Ionicons name="water" size={40} color={Colors.primary} />
        </View>
        <Text style={styles.loginTitle}>Welcome to CleanFlow</Text>
        <Text style={styles.loginSubtitle}>
          Create your free account to track discharges and earn rewards.
        </Text>
      </View>

      {/* Form card */}
      <View style={styles.formCard}>
        {/* Name */}
        <Text style={styles.inputLabel}>Your Name</Text>
        <View style={styles.inputWrapper}>
          <Ionicons name="person-outline" size={18} color={Colors.textLight} />
          <TextInput
            style={styles.input}
            placeholder="e.g. Maria Tromp"
            placeholderTextColor={Colors.textMuted}
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
            returnKeyType="next"
          />
        </View>

        {/* Email */}
        <Text style={[styles.inputLabel, { marginTop: 14 }]}>Email Address</Text>
        <View style={[styles.inputWrapper, !!emailError && styles.inputWrapperError]}>
          <Ionicons name="mail-outline" size={18} color={Colors.textLight} />
          <TextInput
            style={styles.input}
            placeholder="you@example.com"
            placeholderTextColor={Colors.textMuted}
            value={email}
            onChangeText={t => { setEmail(t); setEmailError(''); }}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="done"
            onSubmitEditing={handleSave}
          />
        </View>
        {!!emailError && <Text style={styles.errorText}>{emailError}</Text>}

        <TouchableOpacity style={styles.loginBtn} onPress={handleSave} activeOpacity={0.85}>
          <Text style={styles.loginBtnText}>Create Account</Text>
          <Ionicons name="arrow-forward" size={18} color={Colors.white} />
        </TouchableOpacity>

        <Text style={styles.loginNote}>
          No password needed. Your account is stored on this device.
        </Text>
      </View>
    </KeyboardAvoidingView>
  );
}

// ──────────────────────────────────────────────
// Logged-in Account view
// ──────────────────────────────────────────────

function AccountView() {
  const { userProfile, dischargeHistory, signOut } = useApp();
  const router = useRouter();
  const points = dischargeHistory.length * 10;
  const { tier, color: tierColor } = pointsToTier(points);
  const initials = getInitials(userProfile.name);
  const nextTierPoints = points < 200 ? 200 : points < 500 ? 500 : null;
  const progress = nextTierPoints
    ? Math.min((points / nextTierPoints) * 100, 100)
    : 100;

  const handleSignOut = () => {
    Alert.alert('Sign out?', 'You will be returned to the login screen.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign out', style: 'destructive', onPress: signOut },
    ]);
  };

  return (
    <>
      {/* Profile card */}
      <View style={styles.profileCard}>
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarInitials}>{initials}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.profileName}>{userProfile.name}</Text>
          <Text style={styles.profileEmail}>{userProfile.email}</Text>
        </View>
        <TouchableOpacity
          style={styles.editBtn}
          onPress={() => router.push('/edit-profile')}
          hitSlop={8}>
          <Ionicons name="pencil-outline" size={17} color={Colors.primaryDark} />
        </TouchableOpacity>
      </View>

      {/* Stats row */}
      <View style={styles.statsRow}>
        {/* Dispatches */}
        <View style={styles.statCard}>
          <Ionicons name="checkmark-circle" size={26} color={Colors.primary} />
          <Text style={styles.statNumber}>{dischargeHistory.length}</Text>
          <Text style={styles.statLabel}>Verified{'\n'}Dispatches</Text>
        </View>

        {/* Points */}
        <View style={styles.statCard}>
          <Ionicons name="star" size={26} color="#F5A623" />
          <Text style={styles.statNumber}>{points}</Text>
          <Text style={styles.statLabel}>Points{'\n'}Earned</Text>
        </View>

        {/* Tier */}
        <View style={styles.statCard}>
          <Ionicons name="ribbon" size={26} color={tierColor} />
          <Text style={[styles.statNumber, { color: tierColor }]}>{tier}</Text>
          <Text style={styles.statLabel}>Current{'\n'}Tier</Text>
        </View>
      </View>

      {/* Points progress bar */}
      {nextTierPoints && (
        <View style={styles.progressCard}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressLabel}>
              Progress to {points < 200 ? 'Silver' : 'Gold'}
            </Text>
            <Text style={styles.progressPoints}>
              {points} / {nextTierPoints} pts
            </Text>
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${progress}%` as any }]} />
          </View>
          <Text style={styles.progressHint}>
            {nextTierPoints - points} more points for a{' '}
            {points < 200 ? 'Silver' : 'Gold'} discount reward 🎉
          </Text>
        </View>
      )}
      {!nextTierPoints && (
        <View style={styles.progressCard}>
          <Text style={styles.progressLabel}>🥇 You've reached Gold tier!</Text>
          <Text style={styles.progressHint}>
            Enjoy exclusive discounts with verified CleanFlow trucks.
          </Text>
        </View>
      )}

      {/* Settings button */}
      <TouchableOpacity
        style={styles.settingsBtn}
        onPress={() => router.push('/account-settings')}
        activeOpacity={0.8}>
        <View style={styles.settingsBtnLeft}>
          <View style={styles.settingsBtnIcon}>
            <Ionicons name="settings-outline" size={20} color={Colors.primaryDark} />
          </View>
          <Text style={styles.settingsBtnLabel}>Settings</Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={Colors.textLight} />
      </TouchableOpacity>

      {/* Sign out */}
      <TouchableOpacity style={styles.signOutBtn} onPress={handleSignOut} activeOpacity={0.8}>
        <Ionicons name="log-out-outline" size={18} color={Colors.error} />
        <Text style={styles.signOutText}>Sign Out</Text>
      </TouchableOpacity>

      <View style={{ height: 40 }} />
    </>
  );
}

// ──────────────────────────────────────────────
// Screen
// ──────────────────────────────────────────────

export default function AccountScreen() {
  const { userProfile } = useApp();

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        <ScreenHeader blobVariant="left" />

        {userProfile.isLoggedIn ? <AccountView /> : <LoginForm />}
      </ScrollView>
    </SafeAreaView>
  );
}

// ──────────────────────────────────────────────
// Styles
// ──────────────────────────────────────────────

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  scroll: { flex: 1 },
  content: { paddingBottom: 16 },

  // ── Login ──
  loginHero: {
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingTop: 16,
    paddingBottom: 8,
    gap: 10,
  },
  loginIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.primaryUltraLight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.primaryLight,
  },
  loginTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.text,
    textAlign: 'center',
  },
  loginSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  formCard: {
    backgroundColor: Colors.card,
    borderRadius: 20,
    marginHorizontal: 20,
    marginTop: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07,
    shadowRadius: 10,
    elevation: 3,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: 6,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Colors.background,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: Colors.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  inputWrapperError: {
    borderColor: Colors.error,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: Colors.text,
  },
  errorText: {
    fontSize: 12,
    color: Colors.error,
    marginTop: 4,
  },
  loginBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.primaryDark,
    borderRadius: 14,
    paddingVertical: 15,
    marginTop: 20,
  },
  loginBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.white,
  },
  loginNote: {
    fontSize: 12,
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: 12,
    lineHeight: 17,
  },

  // ── Profile card ──
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginHorizontal: 20,
    marginTop: 16,
    backgroundColor: Colors.primaryUltraLight,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.primaryLight,
  },
  avatarCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.white,
  },
  profileName: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.text,
  },
  profileEmail: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  editBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.primaryLight,
  },

  // ── Stats ──
  statsRow: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginTop: 16,
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
    gap: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  statNumber: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.text,
  },
  statLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 15,
  },

  // ── Progress ──
  progressCard: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    marginHorizontal: 20,
    marginTop: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  progressLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.text,
  },
  progressPoints: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  progressTrack: {
    height: 8,
    backgroundColor: Colors.border,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: 4,
  },
  progressHint: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 8,
    lineHeight: 17,
  },

  // ── Settings button ──
  settingsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.card,
    borderRadius: 16,
    marginHorizontal: 20,
    marginTop: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  settingsBtnLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  settingsBtnIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.primaryUltraLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsBtnLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.text,
  },

  // ── Sign out ──
  signOutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginHorizontal: 20,
    marginTop: 12,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#FECDCD',
    backgroundColor: '#FFF5F5',
  },
  signOutText: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.error,
  },
});
