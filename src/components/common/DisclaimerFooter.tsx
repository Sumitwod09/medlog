import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { C } from '../../constants/colors';
import { T } from '../../constants/typography';
import { useFontScale } from '../../context/FontScaleContext';

export default function DisclaimerFooter() {
  const { fontScale } = useFontScale();
  return (
    <View style={styles.container}>
      <Text style={[styles.text, { fontSize: T.xs * fontScale }]}>
        MedLog does not prescribe medication.{'\n'}
        Consult your doctor before any changes.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  text: {
    color:     C.labelTertiary,
    textAlign: 'center',
    lineHeight: 18,
  },
});
