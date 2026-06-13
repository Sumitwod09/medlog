import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useMedicineStore, MealGroup } from '../../src/store/medicineStore';
import { useLogStore } from '../../src/store/logStore';
import DailyColumnHeader from '../../src/components/daily/DailyColumnHeader';
import DailyMedRow from '../../src/components/daily/DailyMedRow';
import DisclaimerFooter from '../../src/components/common/DisclaimerFooter';
import { C } from '../../src/constants/colors';
import { T } from '../../src/constants/typography';
import { L } from '../../src/constants/layout';
import { useFontScale } from '../../src/context/FontScaleContext';
import {
  formatDisplayDate,
  formatKey,
  addDays,
  MIN_DATE,
  todayKey,
} from '../../src/utils/dateUtils';
import { storage } from '../../src/storage/mmkvStorage';

const MEAL_ORDER: MealGroup[] = ['breakfast', 'lunch', 'dinner'];
const SECTION_LABELS: Record<MealGroup, string> = {
  breakfast: 'BREAKFAST',
  lunch:     'LUNCH',
  dinner:    'DINNER',
};

export default function DailyScreen() {
  const { fontScale }    = useFontScale();
  const medicines        = useMedicineStore((s) => s.medicines);
  const { logs, toggleDose } = useLogStore();

  const [selectedDate, setSelectedDate] = useState<Date>(() => {
    const lastOpened = storage.getString('medlog_last_opened_date');
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today;
  });
  const [showPicker, setShowPicker]     = useState(false);

  useFocusEffect(
    useCallback(() => {
      storage.set('medlog_last_opened_date', formatKey(selectedDate));
    }, [selectedDate]),
  );

  const activeMeds = medicines.filter((m) => m.isActive);

  const grouped = MEAL_ORDER.reduce<Record<MealGroup, typeof activeMeds>>(
    (acc, slot) => {
      acc[slot] = activeMeds.filter((m) => m.mealGroup === slot);
      return acc;
    },
    { breakfast: [], lunch: [], dinner: [] },
  );

  const takenCount  = activeMeds.filter((m) => {
    const key   = `${m.id}_${formatKey(selectedDate)}`;
    return logs[key]?.taken;
  }).length;
  const missedCount = activeMeds.length - takenCount;

  function goBack() {
    const prev = addDays(selectedDate, -1);
    if (prev >= MIN_DATE) setSelectedDate(prev);
  }

  function goForward() {
    const next = addDays(selectedDate, 1);
    setSelectedDate(next);
  }

  function onDateChange(_: any, date?: Date) {
    setShowPicker(Platform.OS === 'ios');
    if (date) {
      const d = new Date(date);
      d.setHours(0, 0, 0, 0);
      if (d >= MIN_DATE) setSelectedDate(d);
    }
  }

  return (
    <View style={styles.container}>
      {/* Nav header handled by tab layout — add + button via options */}
      <View style={styles.dayNav}>
        <TouchableOpacity onPress={goBack} style={styles.navBtn} hitSlop={8}>
          <Ionicons name="chevron-back" size={22} color={C.teal} />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setShowPicker(true)} style={styles.dateLabel}>
          <Text style={[styles.dateText, { fontSize: T.base * fontScale }]}>
            {formatDisplayDate(selectedDate)}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={goForward} style={styles.navBtn} hitSlop={8}>
          <Ionicons name="chevron-forward" size={22} color={C.teal} />
        </TouchableOpacity>
      </View>

      {showPicker && (
        <DateTimePicker
          value={selectedDate}
          mode="date"
          display={Platform.OS === 'ios' ? 'inline' : 'default'}
          minimumDate={MIN_DATE}
          onChange={onDateChange}
        />
      )}

      <DailyColumnHeader />

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {MEAL_ORDER.map((slot) => {
          const meds = grouped[slot];
          if (meds.length === 0) return null;
          return (
            <View key={slot}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionLine} />
                <Text style={[styles.sectionLabel, { fontSize: T.xs * fontScale }]}>
                  {SECTION_LABELS[slot]}
                </Text>
                <View style={styles.sectionLine} />
              </View>
              {meds.map((med) => (
                <DailyMedRow
                  key={med.id}
                  medicine={med}
                  date={selectedDate}
                  logs={logs}
                  onToggle={toggleDose}
                />
              ))}
            </View>
          );
        })}

        <View style={styles.complianceBar}>
          <View style={styles.complianceItem}>
            <Ionicons name="checkmark-circle" size={18} color={C.taken} />
            <Text style={[styles.complianceText, { fontSize: T.sm * fontScale }]}>
              {' '}{takenCount}/{activeMeds.length} taken
            </Text>
          </View>
          <View style={styles.complianceItem}>
            <Ionicons name="close-circle" size={18} color={C.missed} />
            <Text style={[styles.complianceText, { fontSize: T.sm * fontScale }]}>
              {' '}{missedCount} not taken
            </Text>
          </View>
        </View>

        <DisclaimerFooter />
      </ScrollView>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex:            1,
    backgroundColor: C.bg,
  },
  dayNav: {
    flexDirection:   'row',
    alignItems:      'center',
    backgroundColor: C.surface,
    paddingVertical: 10,
    paddingHorizontal: L.pad,
    borderBottomWidth: L.borderWidth,
    borderBottomColor: C.border,
  },
  navBtn: {
    padding: 6,
  },
  dateLabel: {
    flex:       1,
    alignItems: 'center',
  },
  dateText: {
    color:      C.navy,
    fontWeight: '600',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  sectionHeader: {
    flexDirection:   'row',
    alignItems:      'center',
    paddingHorizontal: L.pad,
    paddingVertical:   8,
    backgroundColor:   C.sectionBg,
    gap:              8,
  },
  sectionLine: {
    flex:        1,
    height:      1,
    backgroundColor: C.border,
  },
  sectionLabel: {
    color:       C.labelSecondary,
    fontWeight:  '600',
    letterSpacing: 0.8,
  },
  complianceBar: {
    flexDirection:     'row',
    justifyContent:    'center',
    gap:               24,
    paddingVertical:   16,
    paddingHorizontal: L.pad,
    backgroundColor:   C.surface,
    marginTop:         8,
    marginHorizontal:  L.pad,
    borderRadius:      L.radius,
    borderWidth:       L.borderWidth,
    borderColor:       C.border,
  },
  complianceItem: {
    flexDirection: 'row',
    alignItems:    'center',
  },
  complianceText: {
    color: C.labelPrimary,
  },
});
