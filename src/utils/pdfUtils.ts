import * as Print from 'expo-print';
import { router } from 'expo-router';
import { Medicine } from '../store/medicineStore';
import { LogStore } from '../store/logStore';
import { PatientSettings } from '../store/medicineStore';
import { storage } from '../storage/mmkvStorage';
import { DEFAULT_PATIENT } from '../constants/defaults';
import { formatKey, formatDisplayDate, formatShortDate, getDatesInRange } from './dateUtils';

function getSettings(): PatientSettings {
  const raw = storage.getString('medlog_patient_settings');
  return raw ? JSON.parse(raw) : DEFAULT_PATIENT;
}

function cellHtml(medicine: Medicine, slot: 'breakfast' | 'lunch' | 'dinner', date: Date, logs: LogStore): string {
  if (medicine.mealGroup !== slot) {
    return '<td style="text-align:center;color:#ABABAB;font-style:italic;">–</td>';
  }
  const key   = `${medicine.id}_${formatKey(date)}`;
  const entry = logs[key];
  if (entry?.taken) {
    return '<td style="text-align:center;color:#34C759;font-weight:bold;">✓</td>';
  }
  return '<td style="text-align:center;color:#C6C6C8;">□</td>';
}

export function buildPdfHtml(
  medicines: Medicine[],
  logs: LogStore,
  fromDate: Date,
  toDate: Date,
): string {
  const s      = getSettings();
  const dates  = getDatesInRange(fromDate, toDate);
  const active = medicines.filter((m) => m.isActive);

  const periodStr = fromDate.toDateString() === toDate.toDateString()
    ? formatShortDate(fromDate)
    : `${formatShortDate(fromDate)} – ${formatShortDate(toDate)}`;

  const now = new Date().toLocaleString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });

  let takenTotal  = 0;
  let missedTotal = 0;

  for (const date of dates) {
    for (const med of active) {
      const key   = `${med.id}_${formatKey(date)}`;
      const entry = logs[key];
      if (entry?.taken) takenTotal++;
      else missedTotal++;
    }
  }

  const adherence = (takenTotal + missedTotal) > 0
    ? Math.round((takenTotal / (takenTotal + missedTotal)) * 100)
    : 0;

  const prescriptionRows = active.map((m) =>
    `<tr>
      <td>${m.name}${m.footnote ? `<br><span style="font-size:11px;color:#FF9500;font-style:italic;">*${m.footnote}</span>` : ''}</td>
      <td>${m.composition}</td>
      <td style="text-transform:capitalize;">${m.mealGroup}</td>
      <td>${m.instruction}</td>
    </tr>`
  ).join('');

  const dailySections = dates.map((date) => {
    const rows = active.map((med) =>
      `<tr>
        <td>${med.name}${med.footnote ? `<br><span style="font-size:10px;color:#FF9500;font-style:italic;">*${med.footnote}</span>` : ''}</td>
        ${cellHtml(med, 'breakfast', date, logs)}
        ${cellHtml(med, 'lunch', date, logs)}
        ${cellHtml(med, 'dinner', date, logs)}
      </tr>`
    ).join('');

    return `
      <div class="day-section">
        <h3 style="color:#0D1B4B;margin:16px 0 8px;">${formatDisplayDate(date)}</h3>
        <table>
          <thead>
            <tr>
              <th style="text-align:left;width:50%;">Medicine</th>
              <th>Breakfast</th>
              <th>Lunch</th>
              <th>Dinner</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>`;
  }).join('');

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8"/>
<style>
  body { font-family: -apple-system, Arial, sans-serif; font-size: 13px; color: #000; margin: 0; padding: 20px; }
  .page-header { border-bottom: 2px solid #0D1B4B; padding-bottom: 12px; margin-bottom: 16px; }
  .page-header h1 { color: #0D1B4B; margin: 0 0 8px; font-size: 20px; }
  .meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4px 16px; font-size: 12px; }
  .meta-label { color: #6B6B6B; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
  th { background: #0D1B4B; color: #fff; padding: 8px; text-align: center; font-size: 12px; }
  td { border: 1px solid #E0E0E0; padding: 6px 8px; font-size: 12px; vertical-align: middle; }
  tr:nth-child(even) td { background: #F8F8F8; }
  .section-title { font-size: 14px; font-weight: bold; color: #0D1B4B; margin: 20px 0 8px; text-transform: uppercase; letter-spacing: 0.5px; }
  .summary-box { border: 1px solid #C6C6C8; border-radius: 8px; padding: 16px; margin-top: 20px; }
  .footer { margin-top: 30px; border-top: 1px solid #C6C6C8; padding-top: 10px; font-size: 11px; color: #6B6B6B; }
  @media print { .day-section { page-break-inside: avoid; } }
</style>
</head>
<body>
  <div class="page-header">
    <h1>MedLog — Medication Adherence Report</h1>
    <div class="meta-grid">
      <div><span class="meta-label">Patient:</span> ${s.patientName}</div>
      <div><span class="meta-label">Hospital ID:</span> ${s.hospitalId}</div>
      <div><span class="meta-label">Doctor:</span> ${s.doctorName}</div>
      <div><span class="meta-label">Clinic:</span> ${s.clinicName}</div>
      <div><span class="meta-label">Period:</span> ${periodStr}</div>
      <div><span class="meta-label">Diagnosis:</span> ${s.diagnosis}</div>
      <div><span class="meta-label">Generated:</span> ${now}</div>
    </div>
  </div>

  <div class="section-title">Prescription Summary</div>
  <table>
    <thead>
      <tr>
        <th style="text-align:left;">Medicine</th>
        <th>Composition</th>
        <th>Meal</th>
        <th>Instruction</th>
      </tr>
    </thead>
    <tbody>${prescriptionRows}</tbody>
  </table>

  <div class="section-title">Daily Log</div>
  ${dailySections}

  <div class="summary-box">
    <div class="section-title" style="margin-top:0;">Period Summary</div>
    <table style="width:auto;">
      <tr>
        <td style="padding:6px 16px;border:none;">Total doses taken:</td>
        <td style="padding:6px 16px;border:none;color:#34C759;font-weight:bold;">${takenTotal}</td>
      </tr>
      <tr>
        <td style="padding:6px 16px;border:none;">Total doses missed:</td>
        <td style="padding:6px 16px;border:none;color:#FF3B30;font-weight:bold;">${missedTotal}</td>
      </tr>
      <tr>
        <td style="padding:6px 16px;border:none;">Adherence:</td>
        <td style="padding:6px 16px;border:none;color:#0D1B4B;font-weight:bold;">${adherence}%</td>
      </tr>
    </table>
  </div>

  <div class="footer">
    This log was generated by MedLog. Not a medical document.
    Consult ${s.doctorName} before making any changes.
  </div>
</body>
</html>`;
}

export async function generatePdfUri(html: string): Promise<string> {
  const { uri } = await Print.printToFileAsync({ html, base64: false });
  return uri;
}

export async function openPdfPreview(
  html:      string,
  fromDate:  Date,
  toDate:    Date,
): Promise<void> {
  const uri = await generatePdfUri(html);
  router.push({
    pathname: '/pdf-preview',
    params: {
      uri,
      fromDate: fromDate.toISOString(),
      toDate:   toDate.toISOString(),
    },
  });
}
