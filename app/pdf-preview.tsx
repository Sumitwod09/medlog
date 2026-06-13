import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Text,
  Platform,
  Alert,
} from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { File, Paths } from 'expo-file-system';
import * as LegacyFS from 'expo-file-system/legacy';
import { WebView } from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../src/constants/colors';
import { T } from '../src/constants/typography';
import { useFontScale } from '../src/context/FontScaleContext';
import { useMedicineStore, Medicine } from '../src/store/medicineStore';
import { useLogStore, LogStore } from '../src/store/logStore';
import { getDatesInRange, formatKey } from '../src/utils/dateUtils';

// ─── CSV generation ────────────────────────────────────────────────────────────
function generateCsv(
  medicines: Medicine[],
  logs:      LogStore,
  from:      Date,
  to:        Date,
): string {
  const dates  = getDatesInRange(from, to);
  const active = medicines.filter((m) => m.isActive);

  const header = 'Date,Medicine,Composition,Meal Group,Taken,Taken At';
  const rows   = dates.flatMap((date) => {
    const dateStr = formatKey(date);
    return active.map((med) => {
      const key    = `${med.id}_${dateStr}`;
      const entry  = logs[key];
      const taken  = entry?.taken ? 'Yes' : 'No';
      const takenAt = entry?.takenAt ?? '';
      const name   = `"${med.name.replace(/"/g, '""')}"`;
      const comp   = `"${med.composition.replace(/"/g, '""')}"`;
      return `${dateStr},${name},${comp},${med.mealGroup},${taken},${takenAt}`;
    });
  });

  return [header, ...rows].join('\n');
}

// ─── Screen ────────────────────────────────────────────────────────────────────
export default function PdfPreviewScreen() {
  const { fontScale } = useFontScale();
  const medicines     = useMedicineStore((s) => s.medicines);
  const logs          = useLogStore((s) => s.logs);

  const {
    uri,
    fromDate: fromStr,
    toDate:   toStr,
  } = useLocalSearchParams<{ uri: string; fromDate: string; toDate: string }>();

  const [loading, setLoading] = useState(true);
  const [androidLaunched, setAndroidLaunched] = useState(false);

  const fromDate = fromStr ? new Date(fromStr) : new Date();
  const toDate   = toStr   ? new Date(toStr)   : new Date();

  // Android: auto-launch system PDF viewer on mount
  useEffect(() => {
    if (Platform.OS !== 'android' || !uri || androidLaunched) return;
    setAndroidLaunched(true);

    (async () => {
      try {
        const contentUri = await LegacyFS.getContentUriAsync(uri);
        const { startActivityAsync } = await import('expo-intent-launcher');
        await startActivityAsync('android.intent.action.VIEW', {
          data:  contentUri,
          flags: 1,
          type:  'application/pdf',
        });
      } catch (e) {
        console.warn('Could not open system PDF viewer:', e);
      }
    })();
  }, [uri]);

  // Clean up temp file on unmount
  useEffect(() => {
    return () => {
      if (uri) {
        try { new File(uri).delete(); } catch {}
      }
    };
  }, [uri]);

  async function handleShare() {
    if (!uri) return;
    try {
      await Sharing.shareAsync(uri, { mimeType: 'application/pdf' });
    } catch (e) {
      console.error(e);
    }
  }

  async function handleExportExcel() {
    try {
      const csv     = generateCsv(medicines, logs, fromDate, toDate);
      const csvFile = new File(Paths.cache, 'medlog_report.csv');
      csvFile.write(csv);
      await Sharing.shareAsync(csvFile.uri, {
        mimeType:    'text/csv',
        UTI:         'public.comma-separated-values-text',
        dialogTitle: 'Export MedLog Report',
      });
    } catch (e) {
      Alert.alert('Export failed', String(e));
    }
  }

  function handleClose() {
    router.back();
  }

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: 'PDF Preview',
          headerLeft: () => (
            <TouchableOpacity onPress={handleClose} style={styles.headerBtn}>
              <Text style={{ color: C.teal, fontSize: T.base * fontScale, fontWeight: '500' }}>
                Done
              </Text>
            </TouchableOpacity>
          ),
          headerRight: () => (
            <TouchableOpacity onPress={handleShare} style={styles.headerBtn}>
              <Ionicons name="share-outline" size={22} color={C.teal} />
            </TouchableOpacity>
          ),
        }}
      />

      {/* PDF body — WebView on iOS, placeholder on Android */}
      {Platform.OS === 'android' ? (
        <View style={styles.androidPlaceholder}>
          <Ionicons name="document-text-outline" size={56} color={C.teal} />
          <Text style={styles.androidTitle}>PDF opened in viewer</Text>
          <Text style={styles.androidSub}>
            Use the buttons below to export as Excel or share the PDF.
          </Text>
        </View>
      ) : (
        <>
          {loading && (
            <View style={styles.loader}>
              <ActivityIndicator size="large" color={C.teal} />
            </View>
          )}
          {uri && (
            <WebView
              source={{ uri }}
              style={styles.webview}
              originWhitelist={['file://*', '*']}
              allowFileAccess
              allowFileAccessFromFileURLs
              allowUniversalAccessFromFileURLs
              javaScriptEnabled={false}
              onLoad={() => setLoading(false)}
              onError={() => setLoading(false)}
            />
          )}
        </>
      )}

      {/* Fixed footer bar */}
      <View style={styles.footerBar}>
        {/* Excel button */}
        <TouchableOpacity style={styles.footerBtnSecondary} onPress={handleExportExcel} activeOpacity={0.8}>
          <Ionicons name="grid-outline" size={20} color={C.teal} />
          <Text style={styles.footerBtnSecondaryText}>Excel</Text>
        </TouchableOpacity>

        {/* Share / Save button */}
        <TouchableOpacity style={styles.footerBtnPrimary} onPress={handleShare} activeOpacity={0.8}>
          <Ionicons name="share-outline" size={20} color="white" />
          <Text style={styles.footerBtnPrimaryText}>Share / Save</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex:            1,
    backgroundColor: C.bg,
  },
  webview: {
    flex: 1,
  },
  loader: {
    ...StyleSheet.absoluteFill,
    alignItems:      'center',
    justifyContent:  'center',
    backgroundColor: C.bg,
    zIndex:          10,
  },
  headerBtn: {
    paddingHorizontal: 4,
  },

  // Android placeholder
  androidPlaceholder: {
    flex:            1,
    alignItems:      'center',
    justifyContent:  'center',
    paddingHorizontal: 32,
    gap:             12,
  },
  androidTitle: {
    fontSize:   18,
    fontWeight: '600',
    color:      C.navy,
    textAlign:  'center',
  },
  androidSub: {
    fontSize:  14,
    color:     C.labelSecondary,
    textAlign: 'center',
    lineHeight: 21,
  },

  // Footer bar
  footerBar: {
    flexDirection:    'row',
    padding:          16,
    paddingBottom:    Platform.OS === 'android' ? 24 : 32,
    gap:              12,
    backgroundColor:  'white',
    borderTopWidth:   StyleSheet.hairlineWidth,
    borderTopColor:   C.border,
  },
  footerBtnSecondary: {
    flex:            1,
    flexDirection:   'row',
    alignItems:      'center',
    justifyContent:  'center',
    gap:             8,
    borderRadius:    14,
    backgroundColor: C.sectionBg,
    paddingVertical: 14,
  },
  footerBtnSecondaryText: {
    fontSize:   16,
    fontWeight: '600',
    color:      C.teal,
  },
  footerBtnPrimary: {
    flex:            2,
    flexDirection:   'row',
    alignItems:      'center',
    justifyContent:  'center',
    gap:             8,
    borderRadius:    14,
    backgroundColor: C.teal,
    paddingVertical: 14,
  },
  footerBtnPrimaryText: {
    fontSize:   16,
    fontWeight: '600',
    color:      'white',
  },
});
