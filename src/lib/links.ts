import { Linking } from 'react-native';

export async function openUrl(url: string): Promise<boolean> {
  try {
    await Linking.openURL(url);
    return true;
  } catch {
    return false;
  }
}

/** Opens coordinates in the platform's maps handler (Google Maps app/web or Apple Maps). */
export function openMapCoordinates(latitude: number, longitude: number): Promise<boolean> {
  return openUrl(`https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`);
}
