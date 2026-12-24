/**
 * MEDCARE — système visuel premium.
 * Palette centralisée : toute l'application partage les mêmes tokens.
 */
export const COLORS = {
  navy: '#092B59',
  primaryDark: '#0D438F',
  primary: '#1769D2',
  primaryLight: '#3B8BEA',
  primarySoft: '#E5F0FF',
  primaryMist: '#F3F7FD',
  cyan: '#19A9C7',
  bg: '#F4F7FB',
  card: '#FFFFFF',
  text: '#142943',
  textLight: '#687B93',
  placeholder: '#9AAAC0',
  border: '#E4EBF4',
  success: '#15966B',
  warning: '#C78319',
  danger: '#D84D58',
  live: '#14AFC4',
  successBg: '#E4F6EF',
  warningBg: '#FFF4DF',
  dangerBg: '#FCEAEC',
  infoBg: '#E8F1FF',
};
export const SPACING = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };
export const RADIUS = { sm: 10, md: 14, lg: 20, xl: 26, pill: 999 };
export const SHADOW = {
  card: { shadowColor: '#17365D', shadowOpacity: 0.045, shadowRadius: 14, shadowOffset: { width: 0, height: 5 }, elevation: 2 },
  raised: { shadowColor: '#1258B5', shadowOpacity: 0.16, shadowRadius: 20, shadowOffset: { width: 0, height: 9 }, elevation: 5 },
};
export const FONT = {
  title: { fontSize: 26, fontWeight: '800', color: COLORS.text, letterSpacing: -0.7 },
  h2: { fontSize: 18, fontWeight: '700', color: COLORS.text },
  body: { fontSize: 15, color: COLORS.text },
  small: { fontSize: 13, color: COLORS.textLight },
};
export const STATUS_LABELS = {
  en_attente: { label: 'En attente', color: COLORS.warning, bg: COLORS.warningBg },
  confirme: { label: 'Confirmé', color: COLORS.primary, bg: COLORS.infoBg },
  termine: { label: 'Terminé', color: COLORS.success, bg: COLORS.successBg },
  annule: { label: 'Annulé', color: COLORS.danger, bg: COLORS.dangerBg },
};
export const INVOICE_STATUS_LABELS = {
  impayee: { label: 'Impayée', color: COLORS.danger, bg: COLORS.dangerBg },
  payee: { label: 'Payée', color: COLORS.success, bg: COLORS.successBg },
  annulee: { label: 'Annulée', color: COLORS.warning, bg: COLORS.warningBg },
};
export const URGENCY_LABELS = {
  low: { label: 'Non urgent', color: COLORS.success, bg: COLORS.successBg },
  moderate: { label: 'Modéré', color: COLORS.primary, bg: COLORS.infoBg },
  high: { label: 'À voir rapidement', color: COLORS.warning, bg: COLORS.warningBg },
  emergency: { label: 'Urgence', color: COLORS.danger, bg: COLORS.dangerBg },
};
export const MODE_LABELS = {
  video: { label: 'Appel vidéo', icon: 'videocam' },
  chat: { label: 'Chat', icon: 'chatbubbles' },
};
export const ROLE_LABELS = { admin: 'Administrateur', doctor: 'Médecin', patient: 'Patient' };
export const TONES = {
  primary: { fg: COLORS.primary, bg: COLORS.primarySoft },
  success: { fg: COLORS.success, bg: COLORS.successBg },
  warning: { fg: COLORS.warning, bg: COLORS.warningBg },
  danger: { fg: COLORS.danger, bg: COLORS.dangerBg },
};
