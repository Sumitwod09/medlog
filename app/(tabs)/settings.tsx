import React from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
} from 'react-native';
import Slider from '@react-native-community/slider';
import { useSettingsStore } from '../../src/store/settingsStore';
import DisclaimerFooter from '../../src/components/common/DisclaimerFooter';
import { C } from '../../src/constants/colors';
import { T } from '../../src/constants/typography';
import { L } from '../../src/constants/layout';
import { useFontScale } from '../../src/context/FontScaleContext';

const PATIENT_FIELDS: { key: keyof import('../../src/store/medicineStore').PatientSettings; label: string; multiline?: boolean }[] = [
  { key: 'patientName', label: 'Patient Name' },
  { key: 'doctorName',  label: 'Doctor Name' },
  { key: 'clinicName',  label: 'Clinic Name' },
  { key: 'hospitalId',  label: 'Hospital ID' },
  { key: 'diagnosis',   label: 'Diagnosis', multiline: true },
];

export default function SettingsScreen() {
  const { fontScale, setFontScale } = useFontScale();
  const patient      = useSettingsStore((s) => s.patient);
  const updatePatient = useSettingsStore((s) => s.updatePatient);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={[styles.sectionTitle, { fontSize: T.xs * fontScale }]}>PATIENT INFO</Text>
      <View style={styles.card}>
        {PATIENT_FIELDS.map((field, idx) => (
          <View
            key={field.key}
            style={[
              styles.fieldRow,
              idx < PATIENT_FIELDS.length - 1 && styles.fieldBorder,
            ]}
          >
            <Text style={[styles.fieldLabel, { fontSize: T.xs * fontScale }]}>
              {field.label}
            </Text>
            <TextInput
              style={[
                styles.fieldInput,
                { fontSize: T.base * fontScale },
                field.multiline && styles.fieldInputMulti,
              ]}
              value={patient[field.key]}
              onChangeText={(v) => updatePatient({ [field.key]: v })}
              placeholderTextColor={C.labelTertiary}
              multiline={field.multiline}
              numberOfLines={field.multiline ? 2 : 1}
            />
          </View>
        ))}
      </View>

      <Text style={[styles.sectionTitle, { fontSize: T.xs * fontScale }]}>DISPLAY</Text>
      <View style={styles.card}>
        <Text style={[styles.fieldLabel, { fontSize: T.xs * fontScale }]}>Text Size</Text>
        <View style={styles.sliderRow}>
          <Text style={{ fontSize: 12, color: C.labelSecondary }}>A</Text>
          <Slider
            style={styles.slider}
            minimumValue={1.0}
            maximumValue={1.4}
            step={0.1}
            value={fontScale}
            onValueChange={(val) => setFontScale(Math.round(val * 10) / 10)}
            minimumTrackTintColor={C.teal}
            maximumTrackTintColor={C.border}
            thumbTintColor={C.teal}
          />
          <Text style={{ fontSize: 18, color: C.labelSecondary }}>A</Text>
        </View>
        <Text style={[styles.preview, { fontSize: 13 * fontScale }]}>
          Preview text at this size
        </Text>
      </View>

      <DisclaimerFooter />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex:            1,
    backgroundColor: C.bg,
  },
  content: {
    padding:       L.pad,
    paddingBottom: 40,
    gap:           8,
  },
  sectionTitle: {
    color:         C.labelSecondary,
    fontWeight:    '700',
    letterSpacing: 0.8,
    marginTop:     16,
    marginBottom:  4,
    paddingHorizontal: 4,
  },
  card: {
    backgroundColor: C.surface,
    borderRadius:    L.radius,
    borderWidth:     L.borderWidth,
    borderColor:     C.border,
    overflow:        'hidden',
  },
  fieldRow: {
    padding: L.padSm,
    gap:     4,
  },
  fieldBorder: {
    borderBottomWidth: L.borderWidth,
    borderBottomColor: C.border,
  },
  fieldLabel: {
    color:      C.labelSecondary,
    fontWeight: '500',
  },
  fieldInput: {
    color:          C.labelPrimary,
    paddingVertical: 4,
  },
  fieldInputMulti: {
    height:           48,
    textAlignVertical: 'top',
  },
  sliderRow: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           8,
    paddingHorizontal: 4,
  },
  slider: {
    flex: 1,
  },
  preview: {
    color:     C.labelSecondary,
    textAlign: 'center',
    paddingBottom: 8,
    fontStyle:  'italic',
  },
});
