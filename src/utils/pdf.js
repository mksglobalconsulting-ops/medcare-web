import { Platform } from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

const esc = (v) => String(v ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const row = (label, v) => (v ? `<p><b>${label} :</b> ${esc(v).replace(/\n/g, '<br>')}</p>` : '');
const day = (d) => new Date(d || Date.now()).toLocaleDateString('fr-FR');
const meds = (list = []) => list.map((p) => `<li><b>${esc(p.medication_name || p.medicationName)}</b> ${esc([p.dosage, p.frequency, p.duration, p.instructions].filter(Boolean).join(', '))}</li>`).join('');

async function output(title, body) {
  const html = `<html><head><meta charset="utf-8"><title>${title}</title><style>body{font-family:sans-serif;color:#0B1F4D;padding:28px}h1{color:#0B57D0}section{border-top:1px solid #DCE8FA;margin-top:16px}</style></head><body><h1>MedCare</h1><h2>${title}</h2>${body}</body></html>`;
  if (Platform.OS === 'web') {
    const w = window.open('', '_blank');
    if (!w) throw new Error('Fenêtre bloquée');
    w.document.write(html);
    w.document.close();
    w.print();
    return;
  }
  const { uri } = await Print.printToFileAsync({ html });
  await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf' });
}

export function prescriptionPdf({ patient, doctor, specialty, date, prescriptions }) {
  return output('Ordonnance', `${row('Patient', patient)}${row('Médecin', `Dr. ${doctor}`)}${row('Spécialité', specialty)}${row('Date', day(date))}<ul>${meds(prescriptions)}</ul><p style="margin-top:80px;text-align:right">Signature et cachet du médecin</p>`);
}

export function recordPdf({ patient, profile, records, specialtyOf }) {
  const first = profile
    ? `<section><h3>Informations initiales</h3>${row('Groupe sanguin', profile.blood)}${row('Âge indiqué', profile.age)}${row('Handicap', profile.disability)}${row('Allergies', profile.allergies)}${row('Antécédents', profile.history)}${row('Autres', profile.other)}</section>`
    : '';
  const visits = records.map((r) => `<section><h3>Consultation du ${day(r.created_at)}</h3>${row('Médecin', `Dr. ${r.doctor_name}`)}${row('Spécialité', specialtyOf(r))}${row('Maladie diagnostiquée', r.diagnosis)}${row('Symptômes et notes', r.notes)}<ul>${meds(r.prescriptions)}</ul></section>`).join('');
  return output('Dossier médical', `${row('Patient', patient)}${first}${visits}`);
}
