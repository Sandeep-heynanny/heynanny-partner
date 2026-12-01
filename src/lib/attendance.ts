import * as ImageManipulator from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';

/** Why a check-in step stopped (shown in her language). */
export class StepError extends Error {
  constructor(public key: 'locationDenied' | 'locationOff' | 'cameraDenied' | 'genericError') {
    super(key);
  }
}

export type Fix = { lat: number; lng: number; accuracy: number | null };

/** Her current position (asks for permission the first time). */
export async function getFix(): Promise<Fix> {
  const perm = await Location.requestForegroundPermissionsAsync();
  if (perm.status !== 'granted') throw new StepError('locationDenied');
  if (!(await Location.hasServicesEnabledAsync())) throw new StepError('locationOff');
  try {
    const p = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
    return { lat: p.coords.latitude, lng: p.coords.longitude, accuracy: p.coords.accuracy ?? null };
  } catch {
    const last = await Location.getLastKnownPositionAsync({ maxAge: 2 * 60_000 }).catch(() => null);
    if (last) return { lat: last.coords.latitude, lng: last.coords.longitude, accuracy: last.coords.accuracy ?? null };
    throw new StepError('locationOff');
  }
}

/** A front-camera selfie as a small JPEG (base64), or null if she cancelled. */
export async function takeSelfie(): Promise<string | null> {
  const perm = await ImagePicker.requestCameraPermissionsAsync();
  if (perm.status !== 'granted') throw new StepError('cameraDenied');
  const shot = await ImagePicker.launchCameraAsync({ cameraType: ImagePicker.CameraType.front, mediaTypes: ['images'], quality: 0.8 });
  const uri = shot.canceled ? null : shot.assets[0]?.uri;
  if (!uri) return null;
  // About 720 px wide, ~60-120 KB: enough to see her face, quick to upload.
  const img = await ImageManipulator.ImageManipulator.manipulate(uri).resize({ width: 720 }).renderAsync();
  const saved = await img.saveAsync({ compress: 0.6, format: ImageManipulator.SaveFormat.JPEG, base64: true });
  if (!saved.base64) throw new StepError('genericError');
  return saved.base64;
}

/** Metres between two points. */
export function distanceM(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6_371_000;
  const r = (d: number) => (d * Math.PI) / 180;
  const h = Math.sin(r(b.lat - a.lat) / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lng - a.lng) / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)));
}

/**
 * While she's on the way: send her position about every 30 s (and when she
 * moves 50 m). Foreground only: the app must stay open (Expo Go can't track
 * in the background; a store build can, later). Returns a stop function.
 */
export async function trackJourney(send: (fix: Fix) => void): Promise<() => void> {
  const perm = await Location.getForegroundPermissionsAsync();
  if (perm.status !== 'granted') return () => undefined;
  let last = 0;
  const sub = await Location.watchPositionAsync({ accuracy: Location.Accuracy.Balanced, timeInterval: 30_000, distanceInterval: 50 }, (p) => {
    if (Date.now() - last < 25_000) return;
    last = Date.now();
    send({ lat: p.coords.latitude, lng: p.coords.longitude, accuracy: p.coords.accuracy ?? null });
  });
  return () => sub.remove();
}
