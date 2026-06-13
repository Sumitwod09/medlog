import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../../constants/colors';

interface Props {
  selected: string;
  onSelect: (color: string) => void;
}

export default function ColourSwatch({ selected, onSelect }: Props) {
  return (
    <View style={styles.row}>
      {C.swatches.map((color) => (
        <TouchableOpacity
          key={color}
          style={[styles.swatch, { backgroundColor: color }]}
          onPress={() => onSelect(color)}
          activeOpacity={0.7}
        >
          {selected === color && (
            <Ionicons name="checkmark" size={16} color={C.teal} />
          )}
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap:           10,
    flexWrap:      'wrap',
  },
  swatch: {
    width:        36,
    height:       36,
    borderRadius: 18,
    borderWidth:  1.5,
    borderColor:  C.border,
    alignItems:   'center',
    justifyContent: 'center',
  },
});
