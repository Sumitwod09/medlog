import React from 'react';
import {
  View,
  Text,
  SectionList,
  StyleSheet,
} from 'react-native';
import { router } from 'expo-router';
import { useMedicineStore, MealGroup, Medicine } from '../../src/store/medicineStore';
import { useLogStore } from '../../src/store/logStore';
import MedicineListRow from '../../src/components/medicines/MedicineListRow';
import { C } from '../../src/constants/colors';
import { T } from '../../src/constants/typography';
import { L } from '../../src/constants/layout';
import { useFontScale } from '../../src/context/FontScaleContext';

const SECTION_ORDER: MealGroup[] = ['breakfast', 'lunch', 'dinner'];
const SECTION_LABELS: Record<MealGroup, string> = {
  breakfast: 'BREAKFAST',
  lunch:     'LUNCH',
  dinner:    'DINNER',
};

export default function MedicinesScreen() {
  const { fontScale }  = useFontScale();
  const medicines      = useMedicineStore((s) => s.medicines);
  const deleteMedicine = useMedicineStore((s) => s.deleteMedicine);
  const deleteLogs     = useLogStore((s) => s.deleteLogs);

  function handleDelete(id: string) {
    deleteLogs(id);
    deleteMedicine(id);
  }

  const sections = SECTION_ORDER
    .map((slot) => ({
      title: SECTION_LABELS[slot],
      data:  medicines.filter((m) => m.mealGroup === slot && m.isActive),
    }))
    .filter((s) => s.data.length > 0);

  return (
    <View style={styles.container}>
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        renderSectionHeader={({ section }) => (
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionLabel, { fontSize: T.xs * fontScale }]}>
              {section.title}
            </Text>
          </View>
        )}
        renderItem={({ item }) => (
          <MedicineListRow
            medicine={item}
            onPress={() => router.push(`/edit-medicine/${item.id}`)}
            onDelete={handleDelete}
          />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={[styles.emptyText, { fontSize: T.base * fontScale }]}>
              No medicines yet. Tap + to add one.
            </Text>
          </View>
        }
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex:            1,
    backgroundColor: C.bg,
  },
  sectionHeader: {
    backgroundColor:   C.sectionBg,
    paddingHorizontal: L.pad,
    paddingVertical:   8,
    borderBottomWidth: L.borderWidth,
    borderBottomColor: C.border,
  },
  sectionLabel: {
    color:       C.labelSecondary,
    fontWeight:  '700',
    letterSpacing: 0.8,
  },
  listContent: {
    paddingBottom: 32,
    flexGrow:      1,
  },
  empty: {
    flex:           1,
    alignItems:     'center',
    justifyContent: 'center',
    paddingTop:     64,
  },
  emptyText: {
    color: C.labelSecondary,
  },
});
