import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Alert,
  StyleSheet,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import SegmentedControl from '@react-native-segmented-control/segmented-control';
import { useMedicineStore, MealGroup } from '../../src/store/medicineStore';
import { useLogStore } from '../../src/store/logStore';
import ColourSwatch from '../../src/components/medicines/ColourSwatch';
import { C } from '../../src/constants/colors';
import { T } from '../../src/constants/typography';
import { L } from '../../src/constants/layout';
import { useFontScale } from '../../src/context/FontScaleContext';

const MEAL_GROUPS: MealGroup[] = ['breakfast', 'lunch', 'dinner'];
const MEAL_LABELS = ['Breakfast', 'Lunch', 'Dinner'];

export default function EditMedicineScreen() {
  const { fontScale }    = useFontScale();
  const { id }           = useLocalSearchParams<{ id: string }>();
  const medicines        = useMedicineStore((s) => s.medicines);
  const updateMedicine   = useMedicineStore((s) => s.updateMedicine);
  const deleteMedicine   = useMedicineStore((s) => s.deleteMedicine);
  const deleteLogs       = useLogStore((s) => s.deleteLogs);

  const medicine = medicines.find((m) => m.id === id);

  const [name,        setName]        = useState(medicine?.name ?? '');
  const [composition, setComposition] = useState(medicine?.composition ?? '');
  const [mealIndex,   setMealIndex]   = useState(
    Math.max(0, MEAL_GROUPS.indexOf((medicine?.mealGroup ?? 'breakfast') as MealGroup)),
  );
  const [instruction, setInstruction] = useState(medicine?.instruction ?? '');
  const [footnote,    setFootnote]    = useState(medicine?.footnote ?? '');
  const [rowColor,    setRowColor]    = useState<string>(medicine?.rowColor ?? C.swatches[0]);

  function handleSave() {
    if (!name.trim()) {
      Alert.alert('Required', 'Medicine name is required.');
      return;
    }
    if (!id) return;
    updateMedicine(id, {
      name:        name.trim(),
      composition: composition.trim(),
      mealGroup:   MEAL_GROUPS[mealIndex],
      instruction: instruction.trim(),
      footnote:    footnote.trim() || undefined,
      rowColor,
    });
    router.back();
  }

  function confirmDelete() {
    Alert.alert(
      `Delete ${medicine?.name ?? 'medicine'}?`,
      'This will remove the medicine and all its logged history.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text:    'Delete',
          style:   'destructive',
          onPress: () => {
            if (!id) return;
            deleteLogs(id);
            deleteMedicine(id);
            router.back();
          },
        },
      ],
    );
  }

  if (!medicine) {
    return (
      <View style={styles.notFound}>
        <Text style={{ color: C.labelSecondary }}>Medicine not found.</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Stack.Screen
        options={{
          title:       'Edit Medicine',
          headerLeft:  () => (
            <TouchableOpacity onPress={() => router.back()} style={styles.headerBtn}>
              <Text style={[{ color: C.teal, fontSize: T.base * fontScale }]}>Cancel</Text>
            </TouchableOpacity>
          ),
          headerRight: () => (
            <TouchableOpacity onPress={handleSave} style={styles.headerBtn}>
              <Text style={[{ color: C.teal, fontSize: T.base * fontScale, fontWeight: '600' }]}>
                Save
              </Text>
            </TouchableOpacity>
          ),
        }}
      />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.section}>
          <Text style={[styles.label, { fontSize: T.sm * fontScale }]}>
            Medicine Name <Text style={styles.required}>*</Text>
          </Text>
          <TextInput
            style={[styles.input, { fontSize: T.base * fontScale }]}
            value={name}
            onChangeText={setName}
            placeholder="e.g. TAB RECLIMET OD 60"
            placeholderTextColor={C.labelTertiary}
            autoCapitalize="characters"
            returnKeyType="next"
          />
        </View>

        <View style={styles.section}>
          <Text style={[styles.label, { fontSize: T.sm * fontScale }]}>
            Composition / Strength
          </Text>
          <TextInput
            style={[styles.input, { fontSize: T.base * fontScale }]}
            value={composition}
            onChangeText={setComposition}
            placeholder="e.g. 60mg"
            placeholderTextColor={C.labelTertiary}
            returnKeyType="next"
          />
        </View>

        <View style={styles.section}>
          <Text style={[styles.label, { fontSize: T.sm * fontScale }]}>
            Meal Group <Text style={styles.required}>*</Text>
          </Text>
          <SegmentedControl
            values={MEAL_LABELS}
            selectedIndex={mealIndex}
            onChange={(e) => setMealIndex(e.nativeEvent.selectedSegmentIndex)}
            tintColor={C.teal}
            fontStyle={{ color: C.labelPrimary }}
            activeFontStyle={{ color: '#FFF' }}
          />
        </View>

        <View style={styles.section}>
          <Text style={[styles.label, { fontSize: T.sm * fontScale }]}>
            Timing Instruction
          </Text>
          <TextInput
            style={[styles.input, { fontSize: T.base * fontScale }]}
            value={instruction}
            onChangeText={setInstruction}
            placeholder="e.g. Before breakfast"
            placeholderTextColor={C.labelTertiary}
            returnKeyType="next"
          />
        </View>

        <View style={styles.section}>
          <Text style={[styles.label, { fontSize: T.sm * fontScale }]}>
            Footnote (optional)
          </Text>
          <TextInput
            style={[styles.input, styles.inputMulti, { fontSize: T.base * fontScale }]}
            value={footnote}
            onChangeText={setFootnote}
            placeholder="e.g. If FBS > 130, start after 15 days"
            placeholderTextColor={C.labelTertiary}
            multiline
            numberOfLines={2}
            returnKeyType="done"
          />
        </View>

        <View style={styles.section}>
          <Text style={[styles.label, { fontSize: T.sm * fontScale }]}>Row Colour</Text>
          <ColourSwatch selected={rowColor} onSelect={setRowColor} />
        </View>

        <TouchableOpacity style={styles.deleteButton} onPress={confirmDelete} activeOpacity={0.8}>
          <Text style={[styles.deleteButtonText, { fontSize: T.base * fontScale }]}>
            Delete This Medicine
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex:   { flex: 1, backgroundColor: C.bg },
  scroll: { flex: 1 },
  content: {
    padding:       L.pad,
    paddingBottom: 40,
    gap:           20,
  },
  section: {
    gap: 8,
  },
  label: {
    color:      C.labelSecondary,
    fontWeight: '500',
  },
  required: {
    color: C.missed,
  },
  input: {
    backgroundColor: C.surface,
    borderWidth:     L.borderWidth,
    borderColor:     C.border,
    borderRadius:    L.radiusSm,
    paddingHorizontal: 12,
    paddingVertical:   10,
    color:           C.labelPrimary,
  },
  inputMulti: {
    height:           80,
    textAlignVertical: 'top',
  },
  headerBtn: {
    paddingHorizontal: 4,
  },
  deleteButton: {
    marginTop:      20,
    backgroundColor: '#FFF1F2',
    borderWidth:    L.borderWidth,
    borderColor:    C.missed,
    borderRadius:   L.radius,
    paddingVertical: 14,
    alignItems:     'center',
  },
  deleteButtonText: {
    color:      C.missed,
    fontWeight: '600',
  },
  notFound: {
    flex:           1,
    alignItems:     'center',
    justifyContent: 'center',
  },
});
