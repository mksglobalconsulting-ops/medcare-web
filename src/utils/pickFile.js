import { Platform } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';

/**
 * Choix d'un document (PDF / JPEG / PNG) ou prise de photo, renvoyé en base64 pour l'envoi au serveur.
 * Le serveur contrôle de nouveau le format et la taille : ces vérifications ne servent qu'à répondre vite.
 */
export const MAX_BYTES = 5 * 1024 * 1024;
const TOO_BIG = 'Fichier trop volumineux (5 Mo maximum). Choisissez un fichier plus léger ou reprenez la photo.';

const readWeb = (file) =>
  new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(',')[1]);
    r.onerror = () => reject(new Error('Lecture du fichier impossible.'));
    r.readAsDataURL(file);
  });

export async function pickDocument() {
  const res = await DocumentPicker.getDocumentAsync({
    type: ['application/pdf', 'image/jpeg', 'image/png'],
    copyToCacheDirectory: true,
    multiple: false,
  });
  if (res.canceled || !res.assets?.length) return null;
  const a = res.assets[0];
  if (a.size && a.size > MAX_BYTES) throw new Error(TOO_BIG);
  const dataBase64 = Platform.OS === 'web' ? await readWeb(a.file) : await FileSystem.readAsStringAsync(a.uri, { encoding: FileSystem.EncodingType.Base64 });
  if (dataBase64.length * 0.75 > MAX_BYTES) throw new Error(TOO_BIG);
  return { fileName: a.name, dataBase64, size: a.size || Math.round(dataBase64.length * 0.75) };
}

export async function takePhoto() {
  const perm = await ImagePicker.requestCameraPermissionsAsync();
  if (!perm.granted) throw new Error("Autorisez l'appareil photo dans les réglages du téléphone pour photographier un document.");
  const res = await ImagePicker.launchCameraAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, base64: true, quality: 0.6 });
  if (res.canceled || !res.assets?.length || !res.assets[0].base64) return null;
  const a = res.assets[0];
  if (a.base64.length * 0.75 > MAX_BYTES) throw new Error(TOO_BIG);
  return { fileName: a.fileName || `photo-${Date.now()}.jpg`, dataBase64: a.base64, size: Math.round(a.base64.length * 0.75) };
}
