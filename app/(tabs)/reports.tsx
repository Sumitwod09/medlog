import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Modal,
  FlatList,
  StyleSheet,
  Platform,
  ActivityIndicator,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useMedicineStore } from '../../src/store/medicineStore';
import { useLogStore } from '../../src/store/logStore';
import DisclaimerFooter from '../../src/components/common/DisclaimerFooter';
import { C } from '../../src/constants/colors';
import { T } from '../../src/constants/typography';
import { L } from '../../src/constants/layout';
import { useFontScale } from '../../src/context/FontScaleContext';
import { storage } from '../../src/storage/mmkvStorage';
import {
  formatShortDate,
  formatMonthYear,
  getWeekRange,
  getMonthRange,
  getDatesInRange,
} from '../../src/utils/dateUtils';
import { buildPdfHtml, openPdfPreview } from '../../src/utils/pdfUtils';

type RangeMode = 'date' | 'week' | 'month';

const MONTHS = ['January','February','March','April','May','June',
                'July','August','September','October','November','December'];
const YEARS  = [2026, 2027, 2028, 2029, 2030];

export default function ReportsScreen() {
  const { fontScale } = useFontScale();
  const medicines     = useMedicineStore((s) => s.medicines);
  const logs          = useLogStore((s) => s.logs);

  const [mode,          setMode]          = useState<RangeMode>('date');
  const [pickerDate,    setPickerDate]    = useState(new Date());
  const [showDatePick,  setShowDatePick]  = useState(false);
  const [showMonthMod,  setShowMonthMod]  = useState(false);
  const [selMonth,      setSelMonth]      = useState(new Date().getMonth());
  const [selYear,       setSelYear]       = useState(new Date().getFullYear());
  const [generating,    setGenerating]    = useState(false);

  useEffect(() => {
    const savedMode = storage.getString('medlog_report_mode') as RangeMode | undefined;
    const savedFrom = storage.getString('medlog_report_from');
    const savedTo   = storage.getString('medlog_report_to');
    if (savedMode) setMode(savedMode);
    if (savedFrom) setPickerDate(new Date(savedFrom));
  }, []);

  function persistRange(m: RangeMode, from: Date, to: Date) {
    storage.set('medlog_report_mode', m);
    storage.set('medlog_report_from', from.toISOString());
    storage.set('medlog_report_to',   to.toISOString());
  }

  function getRange(): { from: Date; to: Date } {
    if (mode === 'date') {
      const d = new Date(pickerDate);
      d.setHours(0, 0, 0, 0);
      return { from: d, to: d };
    }
    if (mode === 'week') {
      return getWeekRange(pickerDate);
    }
    return getMonthRange(selYear, selMonth);
  }

  const { from, to } = getRange();
  const dates         = getDatesInRange(from, to);
  const active        = medicines.filter((m) => m.isActive);
  const scheduledDoses = dates.length * active.length;

  function rangeLabel(): string {
    if (mode === 'date') return formatShortDate(from);
    if (mode === 'week') {
      const { from: wf, to: wt } = getWeekRange(pickerDate);
      return `${formatShortDate(wf)} – ${formatShortDate(wt)}`;
    }
    return formatMonthYear(new Date(selYear, selMonth, 1));
  }

  function weekSubtitle(): string {
    const { from: wf, to: wt } = getWeekRange(pickerDate);
    return `${formatShortDate(wf)} – ${formatShortDate(wt)}`;
  }

  function onPickerChange(_: any, date?: Date) {
    setShowDatePick(Platform.OS === 'ios');
    if (!date) return;
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    setPickerDate(d);
    if (mode === 'week') {
      const { from: wf, to: wt } = getWeekRange(d);
      persistRange('week', wf, wt);
    } else {
      persistRange('date', d, d);
    }
  }

  async function handlePreview() {
    const { from: f, to: t } = getRange();
    persistRange(mode, f, t);
    setGenerating(true);
    try {
      const html = buildPdfHtml(medicines, logs, f, t);
      await openPdfPreview(html, f, t);
    } catch (e) {
      console.error(e);
    } finally {
      setGenerating(false);
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Mode toggle */}
      <View style={styles.modeRow}>
        {(['date', 'week', 'month'] as RangeMode[]).map((m) => (
          <TouchableOpacity
            key={m}
            style={[styles.modePill, mode === m && styles.modePillActive]}
            onPress={() => setMode(m)}
          >
            <Text style={[
              styles.modePillText,
              { fontSize: T.sm * fontScale },
              mode === m && styles.modePillTextActive,
            ]}>
              {m.charAt(0).toUpperCase() + m.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Date picker row */}
      {(mode === 'date' || mode === 'week') && (
        <View style={styles.card}>
          <Text style={[styles.cardLabel, { fontSize: T.sm * fontScale }]}>
            {mode === 'date' ? 'Select Date:' : 'Select Week:'}
          </Text>
          <TouchableOpacity
            style={styles.pickerRow}
            onPress={() => setShowDatePick(true)}
          >
            <Text style={[styles.pickerText, { fontSize: T.base * fontScale }]}>
              {mode === 'date' ? formatShortDate(pickerDate) : `Week of ${formatShortDate(pickerDate)}`}
            </Text>
            <Text style={styles.chevron}>▾</Text>
          </TouchableOpacity>
          {mode === 'week' && (
            <Text style={[styles.weekSubtitle, { fontSize: T.xs * fontScale }]}>
              {weekSubtitle()}
            </Text>
          )}
        </View>
      )}

      {/* Month picker */}
      {mode === 'month' && (
        <View style={styles.card}>
          <Text style={[styles.cardLabel, { fontSize: T.sm * fontScale }]}>
            Select Month:
          </Text>
          <TouchableOpacity
            style={styles.pickerRow}
            onPress={() => setShowMonthMod(true)}
          >
            <Text style={[styles.pickerText, { fontSize: T.base * fontScale }]}>
              {MONTHS[selMonth]} {selYear}
            </Text>
            <Text style={styles.chevron}>▾</Text>
          </TouchableOpacity>
        </View>
      )}

      {showDatePick && (
        <DateTimePicker
          value={pickerDate}
          mode="date"
          display={Platform.OS === 'ios' ? 'inline' : 'default'}
          onChange={onPickerChange}
        />
      )}

      {/* Summary */}
      <View style={styles.summaryCard}>
        <Text style={[styles.summaryTitle, { fontSize: T.sm * fontScale }]}>
          Exporting: {rangeLabel()}
        </Text>
        <Text style={[styles.summaryMeta, { fontSize: T.xs * fontScale }]}>
          {dates.length} {dates.length === 1 ? 'day' : 'days'} · {scheduledDoses} doses scheduled
        </Text>
      </View>

      <TouchableOpacity
        style={[styles.previewBtn, generating && styles.previewBtnDisabled]}
        onPress={handlePreview}
        disabled={generating}
        activeOpacity={0.8}
      >
        {generating ? (
          <ActivityIndicator color="#FFF" />
        ) : (
          <Text style={[styles.previewBtnText, { fontSize: T.base * fontScale }]}>
            Preview Report
          </Text>
        )}
      </TouchableOpacity>

      <DisclaimerFooter />

      {/* Month picker modal */}
      <Modal
        visible={showMonthMod}
        transparent
        animationType="slide"
        onRequestClose={() => setShowMonthMod(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { fontSize: T.md * fontScale }]}>
                Select Month & Year
              </Text>
              <TouchableOpacity
                onPress={() => {
                  setShowMonthMod(false);
                  const { from: f, to: t } = getMonthRange(selYear, selMonth);
                  persistRange('month', f, t);
                }}
              >
                <Text style={[{ color: C.teal, fontWeight: '600', fontSize: T.base * fontScale }]}>
                  Done
                </Text>
              </TouchableOpacity>
            </View>
            <View style={styles.pickerLists}>
              <FlatList
                style={styles.pickerList}
                data={MONTHS}
                keyExtractor={(_, i) => String(i)}
                renderItem={({ item, index }) => (
                  <TouchableOpacity
                    style={[styles.pickerItem, selMonth === index && styles.pickerItemActive]}
                    onPress={() => setSelMonth(index)}
                  >
                    <Text style={[
                      styles.pickerItemText,
                      { fontSize: T.base * fontScale },
                      selMonth === index && styles.pickerItemTextActive,
                    ]}>
                      {item}
                    </Text>
                  </TouchableOpacity>
                )}
              />
              <FlatList
                style={styles.pickerList}
                data={YEARS}
                keyExtractor={(y) => String(y)}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[styles.pickerItem, selYear === item && styles.pickerItemActive]}
                    onPress={() => setSelYear(item)}
                  >
                    <Text style={[
                      styles.pickerItemText,
                      { fontSize: T.base * fontScale },
                      selYear === item && styles.pickerItemTextActive,
                    ]}>
                      {item}
                    </Text>
                  </TouchableOpacity>
                )}
              />
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex:            1,
    backgroundColor: C.bg,
  },
  content: {
    padding:       L.pad,
    paddingBottom: 40,
    gap:           16,
  },
  modeRow: {
    flexDirection:  'row',
    gap:            10,
  },
  modePill: {
    flex:           1,
    paddingVertical: 8,
    borderRadius:   20,
    borderWidth:    L.borderWidth,
    borderColor:    C.border,
    backgroundColor: C.surface,
    alignItems:     'center',
  },
  modePillActive: {
    backgroundColor: C.teal,
    borderColor:     C.teal,
  },
  modePillText: {
    color: C.labelPrimary,
  },
  modePillTextActive: {
    color:      '#FFF',
    fontWeight: '600',
  },
  card: {
    backgroundColor: C.surface,
    borderRadius:    L.radius,
    borderWidth:     L.borderWidth,
    borderColor:     C.border,
    padding:         L.pad,
    gap:             8,
  },
  cardLabel: {
    color:      C.labelSecondary,
    fontWeight: '500',
  },
  pickerRow: {
    flexDirection:  'row',
    alignItems:     'center',
    justifyContent: 'space-between',
  },
  pickerText: {
    color:      C.labelPrimary,
    fontWeight: '500',
  },
  chevron: {
    color:    C.labelSecondary,
    fontSize: 14,
  },
  weekSubtitle: {
    color: C.labelSecondary,
  },
  summaryCard: {
    backgroundColor: C.tealLight,
    borderRadius:    L.radius,
    borderWidth:     L.borderWidth,
    borderColor:     C.teal,
    padding:         L.pad,
    gap:             4,
  },
  summaryTitle: {
    color:      C.teal,
    fontWeight: '600',
  },
  summaryMeta: {
    color: C.labelSecondary,
  },
  previewBtn: {
    backgroundColor: C.teal,
    borderRadius:    L.radius,
    paddingVertical: 16,
    alignItems:      'center',
  },
  previewBtnDisabled: {
    opacity: 0.6,
  },
  previewBtnText: {
    color:      '#FFF',
    fontWeight: '700',
  },
  modalOverlay: {
    flex:            1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent:  'flex-end',
  },
  modalSheet: {
    backgroundColor: C.surface,
    borderTopLeftRadius:  20,
    borderTopRightRadius: 20,
    paddingBottom:   32,
    maxHeight:       '60%',
  },
  modalHeader: {
    flexDirection:     'row',
    justifyContent:    'space-between',
    alignItems:        'center',
    paddingHorizontal: L.pad,
    paddingVertical:   L.padSm,
    borderBottomWidth: L.borderWidth,
    borderBottomColor: C.border,
  },
  modalTitle: {
    fontWeight: '600',
    color:      C.navy,
  },
  pickerLists: {
    flexDirection: 'row',
    height:        240,
  },
  pickerList: {
    flex: 1,
  },
  pickerItem: {
    paddingVertical:   12,
    paddingHorizontal: L.pad,
    alignItems:        'center',
  },
  pickerItemActive: {
    backgroundColor: C.tealLight,
  },
  pickerItemText: {
    color: C.labelPrimary,
  },
  pickerItemTextActive: {
    color:      C.teal,
    fontWeight: '700',
  },
});
