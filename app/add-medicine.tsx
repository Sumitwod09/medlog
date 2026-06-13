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
import { router, Stack } from 'expo-router';
import SegmentedControl from '@react-native-segmented-control/segmented-control';
import { useMedicineStore, MealGroup } from '../src/store/medicineStore';
import ColourSwatch from '../src/components/medicines/ColourSwatch';
import { C } from '../src/constants/colors';
import { T } from '../src/constants/typography';
import { L } from '../src/constants/layout';
import { useFontScale } from '../src/context/FontScaleContext';

const MEAL_GROUPS: MealGroup[] = ['breakfast', 'lunch', 'dinner'];
const MEAL_LABELS = ['Breakfast', 'Lunch', 'Dinner'];

export default function AddMedicineScreen() {
  const { fontScale } = useFontScale();
  const addMedicine   = useMedicineStore((s) => s.addMedicine);

  const [name,        setName]        = useState('');
  const [composition, setComposition] = useState('');
  const [mealIndex,   setMealIndex]   = useState(0);
  const [instruction, setInstruction] = useState('');
  const [footnote,    setFootnote]    = useState('');
  const [rowColor,    setRowColor]    = useState<string>(C.swatches[0]);

  function handleSave() {
    if (!name.trim()) {
      Alert.alert('Required', 'Medicine name is required.');
      return;
    }
    addMedicine({
      name:        name.trim(),
      composition: composition.trim(),
      mealGroup:   MEAL_GROUPS[mealIndex],
      instruction: instruction.trim(),
      footnote:    footnote.trim() || undefined,
      rowColor,
    });
    router.back();
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Stack.Screen
        options={{
          title:       'Add Medicine',
          headerLeft:  () => (
            <TouchableOpacity onPress={() => router.back()} style={styles.headerBtn}>
              <Text style={[styles.headerBtnText, { color: C.teal, fontSize: T.base * fontScale }]}>
                Cancel
              </Text>
            </TouchableOpacity>
          ),
          headerRight: () => (
            <TouchableOpacity onPress={handleSave} style={styles.headerBtn}>
              <Text style={[styles.headerBtnText, { color: C.teal, fontSize: T.base * fontScale, fontWeight: '600' }]}>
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
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex:   { flex: 1, backgroundColor: C.bg },
  scroll: { flex: 1 },
  content: {
    padding:      L.pad,
    paddingBottom: 40,
    gap:          20,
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
    height:    80,
    textAlignVertical: 'top',
  },
  headerBtn: {
    paddingHorizontal: 4,
  },
  headerBtnText: {
    color: C.teal,
  },
});
