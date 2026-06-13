import React, { useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  StyleSheet,
  Animated,
} from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';
import { Ionicons } from '@expo/vector-icons';
import { Medicine } from '../../store/medicineStore';
import { C } from '../../constants/colors';
import { T } from '../../constants/typography';
import { L } from '../../constants/layout';
import { useFontScale } from '../../context/FontScaleContext';
import MealIcon from '../common/MealIcon';

interface Props {
  medicine: Medicine;
  onPress:  () => void;
  onDelete: (id: string) => void;
}

export default function MedicineListRow({ medicine, onPress, onDelete }: Props) {
  const { fontScale } = useFontScale();
  const swipeableRef  = useRef<Swipeable>(null);

  function confirmDelete() {
    swipeableRef.current?.close();
    Alert.alert(
      `Delete ${medicine.name}?`,
      'This will remove the medicine and all its logged history.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text:    'Delete',
          style:   'destructive',
          onPress: () => onDelete(medicine.id),
        },
      ],
    );
  }

  function renderRightActions(progress: Animated.AnimatedInterpolation<number>) {
    const translateX = progress.interpolate({
      inputRange:  [0, 1],
      outputRange: [80, 0],
    });
    return (
      <Animated.View style={[styles.deleteAction, { transform: [{ translateX }] }]}>
        <TouchableOpacity style={styles.deleteBtn} onPress={confirmDelete}>
          <Ionicons name="trash-outline" size={20} color="#FFF" />
          <Text style={styles.deleteText}>Delete</Text>
        </TouchableOpacity>
      </Animated.View>
    );
  }

  return (
    <Swipeable ref={swipeableRef} renderRightActions={renderRightActions} overshootRight={false}>
      <TouchableOpacity
        style={[styles.row, { backgroundColor: medicine.rowColor }]}
        onPress={onPress}
        activeOpacity={0.75}
      >
        <View style={styles.content}>
          <View style={styles.titleRow}>
            <MealIcon meal={medicine.mealGroup} size={14} color={C.teal} />
            <Text style={[styles.name, { fontSize: T.base * fontScale }]}>
              {' '}{medicine.name}
            </Text>
          </View>
          <Text style={[styles.sub, { fontSize: T.sm * fontScale }]}>
            {medicine.composition} · {medicine.instruction}
          </Text>
          {medicine.footnote ? (
            <Text style={[styles.footnote, { fontSize: T.xs * fontScale }]}>
              *{medicine.footnote}
            </Text>
          ) : null}
        </View>
        <Ionicons name="chevron-forward" size={18} color={C.labelTertiary} />
      </TouchableOpacity>
    </Swipeable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection:   'row',
    alignItems:      'center',
    paddingHorizontal: L.pad,
    paddingVertical:   L.padSm,
    borderBottomWidth: L.borderWidth,
    borderBottomColor: C.border,
    minHeight:         L.rowHeight,
  },
  content: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems:    'center',
  },
  name: {
    color:      C.labelPrimary,
    fontWeight: '500',
  },
  sub: {
    color:     C.labelSecondary,
    marginTop: 2,
  },
  footnote: {
    color:     C.amber,
    fontStyle: 'italic',
    marginTop: 2,
  },
  deleteAction: {
    backgroundColor: C.missed,
    justifyContent:  'center',
  },
  deleteBtn: {
    alignItems:     'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    height:         '100%' as any,
    gap:            4,
  },
  deleteText: {
    color:    '#FFF',
    fontSize: 12,
    fontWeight: '600',
  },
});
