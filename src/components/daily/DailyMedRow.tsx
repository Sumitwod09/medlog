import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Medicine, MealGroup } from '../../store/medicineStore';
import { DoseLogEntry } from '../../store/logStore';
import DailySlotCell from './DailySlotCell';
import { C } from '../../constants/colors';
import { T } from '../../constants/typography';
import { L } from '../../constants/layout';
import { useFontScale } from '../../context/FontScaleContext';

const SLOTS: MealGroup[] = ['breakfast', 'lunch', 'dinner'];

interface Props {
  medicine:   Medicine;
  date:       Date;
  logs:       { [key: string]: DoseLogEntry };
  onToggle:   (medicineId: string, date: Date) => void;
}

export default function DailyMedRow({ medicine, date, logs, onToggle }: Props) {
  const { fontScale } = useFontScale();

  function getEntry(slot: MealGroup) {
    const key = `${medicine.id}_${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    return logs[key];
  }

  return (
    <View style={[styles.row, { backgroundColor: medicine.rowColor }]}>
      <View style={styles.nameCol}>
        <Text style={[styles.name, { fontSize: T.sm * fontScale }]} numberOfLines={2}>
          {medicine.name}
        </Text>
        <Text style={[styles.composition, { fontSize: T.xs * fontScale }]} numberOfLines={1}>
          {medicine.composition}
        </Text>
        {medicine.footnote ? (
          <Text style={[styles.footnote, { fontSize: T.xs * fontScale }]}>
            *{medicine.footnote}
          </Text>
        ) : null}
      </View>
      {SLOTS.map((slot) => {
        const isSlot = medicine.mealGroup === slot;
        const entry  = isSlot ? getEntry(slot) : undefined;
        return (
          <DailySlotCell
            key={slot}
            isSlot={isSlot}
            taken={entry?.taken ?? false}
            takenAt={entry?.takenAt ?? null}
            onPress={() => isSlot && onToggle(medicine.id, date)}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection:   'row',
    alignItems:      'center',
    paddingVertical: L.padSm,
    paddingHorizontal: L.pad,
    borderBottomWidth: L.borderWidth,
    borderBottomColor: C.border,
    minHeight:       L.rowHeight,
  },
  nameCol: {
    flex: 1,
    paddingRight: 8,
  },
  name: {
    color:      C.labelPrimary,
    fontWeight: '500',
  },
  composition: {
    color:     C.labelSecondary,
    marginTop: 2,
  },
  footnote: {
    color:      C.amber,
    fontStyle:  'italic',
    marginTop:  2,
  },
});
