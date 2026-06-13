import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Switch,
  Platform,
  StatusBar,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { storage } from '../src/storage/mmkvStorage';
import { C } from '../src/constants/colors';

// ─── Logo component (View-based, no react-native-svg needed) ──────────────────
function AppLogo({ size = 120 }: { size?: number }) {
  const scale    = size / 200;
  const circleD  = 144 * scale;
  const badgeOut = 32 * scale;
  const badgeIn  = 26 * scale;

  return (
    <View style={{ alignItems: 'center' }}>
      <View>
        <View style={{
          width: circleD, height: circleD, borderRadius: circleD / 2,
          backgroundColor: '#1A9080',
          alignItems: 'center', justifyContent: 'center',
        }}>
          <Text style={{
            fontSize: 58 * scale, fontWeight: '800', color: 'white',
            letterSpacing: -2, includeFontPadding: false,
          }}>ML</Text>
        </View>
        <View style={{
          position: 'absolute', right: 0, bottom: 0,
          width: badgeOut, height: badgeOut, borderRadius: badgeOut / 2,
          backgroundColor: 'white', alignItems: 'center', justifyContent: 'center',
        }}>
          <View style={{
            width: badgeIn, height: badgeIn, borderRadius: badgeIn / 2,
            backgroundColor: '#1A9080', alignItems: 'center', justifyContent: 'center',
          }}>
            <Ionicons name="checkmark" size={Math.round(14 * scale)} color="white" />
          </View>
        </View>
      </View>
      <Text style={{
        fontSize: 22 * scale, fontWeight: '600', color: 'white',
        letterSpacing: 0.2, marginTop: 10 * scale,
      }}>MedLog</Text>
    </View>
  );
}

// ─── Dot progress indicator ────────────────────────────────────────────────────
function Dots({ total, active, light }: { total: number; active: number; light?: boolean }) {
  return (
    <View style={styles.dots}>
      {Array.from({ length: total }).map((_, i) => (
        <View
          key={i}
          style={[
            styles.dot,
            light ? styles.dotLight : styles.dotDark,
            i === active && (light ? styles.dotActiveLight : styles.dotActiveDark),
          ]}
        />
      ))}
    </View>
  );
}

// ─── Feature row for page 2 ────────────────────────────────────────────────────
function FeatureRow({ icon, title, desc }: { icon: string; title: string; desc: string }) {
  return (
    <View style={styles.featureRow}>
      <View style={styles.featureIcon}>
        <Ionicons name={icon as any} size={22} color={C.teal} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.featureTitle}>{title}</Text>
        <Text style={styles.featureDesc}>{desc}</Text>
      </View>
    </View>
  );
}

// ─── Main onboarding screen ────────────────────────────────────────────────────
export default function OnboardingScreen() {
  const [page, setPage] = useState(0);
  const [reminders, setReminders] = useState(false);
  const [largeText, setLargeText] = useState(false);

  function finish() {
    storage.set('medlog_onboarding_done', 'true');
    if (largeText) {
      storage.set('medlog_font_scale', '1.3');
    }
    router.replace('/(tabs)');
  }

  // ── Page 1 — Welcome ────────────────────────────────────────────────────────
  if (page === 0) {
    return (
      <View style={[styles.screen, { backgroundColor: '#9B9FCC' }]}>
        <StatusBar barStyle="light-content" />
        <TouchableOpacity style={styles.skipBtn} onPress={finish}>
          <Text style={styles.skipLight}>Skip</Text>
        </TouchableOpacity>

        <View style={styles.page1Content}>
          <AppLogo size={120} />
          <Text style={styles.welcomeTitle}>Welcome to MedLog</Text>
          <Text style={styles.welcomeSub}>
            A simple daily tracker for Ramesh's prescribed medication.
          </Text>
          <View style={styles.warningCard}>
            <Text style={styles.warningLabel}>⚠ Important</Text>
            <Text style={styles.warningText}>
              MedLog does not suggest or prescribe medication. Always consult
              Dr. Ameya Joshi before making changes to your medication schedule.
            </Text>
          </View>
        </View>

        <View style={styles.footer}>
          <Dots total={3} active={0} light />
          <TouchableOpacity style={styles.btnLight} onPress={() => setPage(1)} activeOpacity={0.8}>
            <Text style={styles.btnLightText}>Continue →</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // ── Page 2 — How it works ────────────────────────────────────────────────────
  if (page === 1) {
    return (
      <View style={[styles.screen, { backgroundColor: '#FFFFFF' }]}>
        <StatusBar barStyle="dark-content" />
        <TouchableOpacity style={styles.skipBtn} onPress={finish}>
          <Text style={styles.skipDark}>Skip</Text>
        </TouchableOpacity>

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={styles.page23Content}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.iconSquare}>
            <Ionicons name="calendar-outline" size={36} color={C.teal} />
          </View>
          <Text style={styles.pageTitle}>How it works</Text>
          <Text style={styles.pageSub}>Three things to know — then you're done.</Text>
          <View style={styles.featureList}>
            <FeatureRow
              icon="grid-outline"
              title="Tap to mark a dose"
              desc="Each row is a medicine, each column is a slot. Tap a cell when you've taken that dose."
            />
            <FeatureRow
              icon="swap-horizontal-outline"
              title="Daily, Week, Month"
              desc="Switch the view at the top. Swipe the grid to move between days."
            />
            <FeatureRow
              icon="share-outline"
              title="Export when you visit the doctor"
              desc="Tap Report to share a PDF or Excel sheet with your doctor — opens right away."
            />
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <Dots total={3} active={1} />
          <TouchableOpacity style={styles.btnTeal} onPress={() => setPage(2)} activeOpacity={0.8}>
            <Text style={styles.btnTealText}>Continue →</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // ── Page 3 — One last thing ──────────────────────────────────────────────────
  return (
    <View style={[styles.screen, { backgroundColor: '#FFFFFF' }]}>
      <StatusBar barStyle="dark-content" />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.page23Content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.iconSquare}>
          <Ionicons name="settings-outline" size={36} color={C.teal} />
        </View>
        <Text style={styles.pageTitle}>One last thing</Text>
        <Text style={styles.pageSub}>You can change these anytime in Settings.</Text>

        <View style={styles.settingsCard}>
          {/* Reminders row */}
          <View style={styles.settingRow}>
            <View style={styles.settingIcon}>
              <Ionicons name="notifications-outline" size={20} color={C.teal} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.settingTitle}>Daily reminders</Text>
              <Text style={styles.settingDesc}>Notify at 8:00 AM, 1:00 PM, and 9:00 PM.</Text>
            </View>
            <Switch
              value={reminders}
              onValueChange={setReminders}
              trackColor={{ false: C.border, true: C.teal }}
              thumbColor="#FFFFFF"
              ios_backgroundColor={C.border}
            />
          </View>
          {/* Large text row */}
          <View style={[styles.settingRow, styles.settingRowBorder]}>
            <View style={styles.settingIcon}>
              <Text style={{ fontSize: 15, fontWeight: '700', color: C.teal }}>Aa</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.settingTitle}>Large text mode</Text>
              <Text style={styles.settingDesc}>Bigger checkboxes and names. Easier to tap.</Text>
            </View>
            <Switch
              value={largeText}
              onValueChange={setLargeText}
              trackColor={{ false: C.border, true: C.teal }}
              thumbColor="#FFFFFF"
              ios_backgroundColor={C.border}
            />
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Dots total={3} active={2} />
        <TouchableOpacity style={styles.btnTeal} onPress={finish} activeOpacity={0.8}>
          <Text style={styles.btnTealText}>Let's start</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  screen: { flex: 1 },

  skipBtn: {
    position: 'absolute',
    top: Platform.OS === 'android' ? 20 : 60,
    right: 20,
    zIndex: 10,
    padding: 10,
  },
  skipLight: { color: 'rgba(255,255,255,0.85)', fontSize: 16, fontWeight: '500' },
  skipDark:  { color: C.teal, fontSize: 16, fontWeight: '500' },

  // Page 1
  page1Content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    paddingTop: 60,
  },
  welcomeTitle: {
    fontSize: 28, fontWeight: '700', color: 'white',
    textAlign: 'center', marginTop: 28, marginBottom: 10,
  },
  welcomeSub: {
    fontSize: 16, color: 'rgba(255,255,255,0.85)',
    textAlign: 'center', lineHeight: 24, marginBottom: 28,
  },
  warningCard: {
    backgroundColor: 'rgba(255,149,0,0.12)',
    borderWidth: 1.5, borderColor: '#FF9500',
    borderRadius: 14, padding: 16, width: '100%',
  },
  warningLabel: {
    color: '#FF9500', fontWeight: '700', fontSize: 14, marginBottom: 6,
  },
  warningText: {
    color: 'rgba(255,255,255,0.9)', fontSize: 13, lineHeight: 20,
  },

  // Pages 2 & 3
  page23Content: {
    paddingTop: 80, paddingHorizontal: 24, paddingBottom: 24,
    alignItems: 'center',
  },
  iconSquare: {
    width: 72, height: 72, borderRadius: 20,
    backgroundColor: C.tealLight,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 20,
  },
  pageTitle: {
    fontSize: 26, fontWeight: '700', color: C.navy,
    textAlign: 'center', marginBottom: 8,
  },
  pageSub: {
    fontSize: 15, color: C.labelSecondary,
    textAlign: 'center', marginBottom: 32,
  },

  // Feature rows (page 2)
  featureList: { width: '100%', gap: 24 },
  featureRow:  { flexDirection: 'row', alignItems: 'flex-start', gap: 14 },
  featureIcon: {
    width: 44, height: 44, borderRadius: 12,
    backgroundColor: C.tealLight,
    alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  },
  featureTitle: { fontSize: 15, fontWeight: '600', color: C.navy, marginBottom: 4 },
  featureDesc:  { fontSize: 13, color: C.labelSecondary, lineHeight: 19 },

  // Settings card (page 3)
  settingsCard: {
    width: '100%', backgroundColor: C.sectionBg,
    borderRadius: 14, overflow: 'hidden',
  },
  settingRow: {
    flexDirection: 'row', alignItems: 'center',
    padding: 16, gap: 12,
  },
  settingRowBorder: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: C.border,
  },
  settingIcon: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: C.tealLight,
    alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  },
  settingTitle: { fontSize: 15, fontWeight: '600', color: C.labelPrimary, marginBottom: 2 },
  settingDesc:  { fontSize: 12, color: C.labelSecondary, lineHeight: 17 },

  // Dots
  dots: { flexDirection: 'row', gap: 6, justifyContent: 'center', marginBottom: 16 },
  dot:  { width: 8, height: 8, borderRadius: 4 },
  dotLight:      { backgroundColor: 'rgba(255,255,255,0.35)' },
  dotDark:       { backgroundColor: 'rgba(14,138,122,0.2)' },
  dotActiveLight: { backgroundColor: 'rgba(255,255,255,0.95)', width: 22 },
  dotActiveDark:  { backgroundColor: C.teal, width: 22 },

  // Footer
  footer: { paddingHorizontal: 24, paddingBottom: Platform.OS === 'android' ? 32 : 48, paddingTop: 8 },

  // Buttons
  btnLight: {
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderRadius: 14, paddingVertical: 16, alignItems: 'center',
  },
  btnLightText: { color: 'white', fontSize: 17, fontWeight: '700' },
  btnTeal: {
    backgroundColor: C.teal,
    borderRadius: 14, paddingVertical: 16, alignItems: 'center',
  },
  btnTealText: { color: 'white', fontSize: 17, fontWeight: '700' },
});
