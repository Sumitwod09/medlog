import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { C } from '../../constants/colors';
import { T } from '../../constants/typography';
import { L } from '../../constants/layout';
import { useFontScale } from '../../context/FontScaleContext';

export default function DailyColumnHeader() {
  const { fontScale } = useFontScale();
  return (
    <View style={styles.row}>
      <View style={styles.nameCol}>
        <Text style={[styles.label, { fontSize: T.xs * fontScale }]}>Medicine</Text>
      </View>
      {(['Bfast', 'Lunch', 'Dinner'] as const).map((label) => (
        <View key={label} style={styles.cell}>
          <Text style={[styles.label, { fontSize: T.xs * fontScale }]}>{label}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection:   'row',
    backgroundColor: C.navy,
    paddingVertical: 6,
    paddingHorizontal: L.pad,
  },
  nameCol: {
    flex: 1,
  },
  cell: {
    width:      L.cellWidth,
    alignItems: 'center',
  },
  label: {
    color:      '#FFFFFF',
    fontWeight: '600',
  },
});
