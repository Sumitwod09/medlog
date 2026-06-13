import React, { useRef, useState } from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  Animated,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../../constants/colors';
import { L } from '../../constants/layout';
import CheckIcon from '../common/CheckIcon';

interface Props {
  isSlot:   boolean;
  taken:    boolean;
  takenAt:  string | null;
  onPress:  () => void;
}

export default function DailySlotCell({ isSlot, taken, takenAt, onPress }: Props) {
  const [showTooltip, setShowTooltip] = useState(false);
  const tooltipOpacity = useRef(new Animated.Value(0)).current;

  function handleLongPress() {
    if (!taken || !takenAt) return;
    setShowTooltip(true);
    Animated.sequence([
      Animated.timing(tooltipOpacity, { toValue: 1, duration: 150, useNativeDriver: true }),
      Animated.delay(2000),
      Animated.timing(tooltipOpacity, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start(() => setShowTooltip(false));
  }

  if (!isSlot) {
    return (
      <View style={styles.cell}>
        <Ionicons name="close" size={14} color={C.labelTertiary} />
      </View>
    );
  }

  return (
    <View style={styles.cell}>
      <TouchableOpacity
        onPress={onPress}
        onLongPress={handleLongPress}
        activeOpacity={0.7}
        style={[styles.checkbox, taken && styles.checkboxTaken]}
      >
        {taken && <CheckIcon size={22} />}
      </TouchableOpacity>
      {showTooltip && takenAt && (
        <Animated.View style={[styles.tooltip, { opacity: tooltipOpacity }]}>
          <Text style={styles.tooltipText}>Taken at {takenAt}</Text>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  cell: {
    width:          L.cellWidth,
    alignItems:     'center',
    justifyContent: 'center',
    position:       'relative',
  },
  checkbox: {
    width:        22,
    height:       22,
    borderRadius: 5,
    borderWidth:  1.5,
    borderColor:  C.border,
    alignItems:   'center',
    justifyContent: 'center',
  },
  checkboxTaken: {
    borderColor: C.teal,
    borderWidth: 0,
  },
  tooltip: {
    position:     'absolute',
    bottom:       28,
    backgroundColor: 'rgba(0,0,0,0.75)',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical:   4,
    zIndex:       999,
    minWidth:     100,
    alignItems:   'center',
  },
  tooltipText: {
    color:    '#FFF',
    fontSize: 11,
  },
});
