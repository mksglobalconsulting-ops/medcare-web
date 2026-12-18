import { Linking, Platform } from 'react-native';
import api from './api';
import { API_URL } from '../constants/config';

/** ---- Espace du médecin ---- */
export const getMyVerification = async () => (await api.get('/doctors/me/verification')).data;
export const uploadDocument = async ({ docType, fileName, dataBase64 }) =>
  (await api.post('/doctors/me/documents', { docType, fileName, dataBase64 }, { timeout: 90000 })).data; // envoi long sur réseau lent
export const deleteDocument = async (id) => (await api.delete(`/doctors/me/documents/${id}`)).data;
export const submitVerification = async () => (await api.post('/doctors/me/submit', { consent: true })).data;

/** ---- Espace de l'administrateur ---- */
export const getDoctorVerification = async (doctorId) => (await api.get(`/doctors/${doctorId}/verification`)).data;
export const reviewDoctor = async (doctorId, decision, note) => (await api.put(`/doctors/${doctorId}/review`, { decision, note })).data;

/**
 * Ouvre un document dans le navigateur / le lecteur PDF du téléphone, via un lien temporaire (5 min).
 * Sur le web, la fenêtre est ouverte AVANT la requête : sinon le navigateur bloque la fenêtre (anti-popup).
 */
export async function openDocument(docId) {
  let win = null;
  if (Platform.OS === 'web' && typeof window !== 'undefined') win = window.open('', '_blank');
  try {
    const { data } = await api.get(`/doctors/documents/${docId}/link`);
    const url = `${API_URL}${data.path}`;
    if (win) win.location.href = url;
    else await Linking.openURL(url);
  } catch (e) {
    if (win) win.close();
    throw e;
  }
}

export const DOC_LABELS = {
  ordre_card: "Carte ou attestation d'inscription à l'Ordre des médecins",
  diploma: 'Diplôme de docteur en médecine',
  id_card: "Pièce d'identité",
  other: 'Autre document justificatif',
};
export const REQUIRED_DOCS = ['ordre_card', 'diploma', 'id_card'];

export const STATUS_INFO = {
  incomplete: { label: 'Dossier incomplet', tone: 'warning' },
  pending: { label: "En cours d'examen", tone: 'warning' },
  approved: { label: 'Validé', tone: 'success' },
  rejected: { label: 'À corriger', tone: 'danger' },
  suspended: { label: 'Suspendu', tone: 'danger' },
};

export const formatSize = (b) => (b >= 1048576 ? `${(b / 1048576).toFixed(1)} Mo` : `${Math.max(1, Math.round(b / 1024))} Ko`);
