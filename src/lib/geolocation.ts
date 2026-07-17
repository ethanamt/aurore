import { HOME_CITIES } from '@/lib/config';

export interface LocationInfo {
  city: string | null;
  country: string | null;
  latitude: number;
  longitude: number;
}

function getPosition(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation not supported'));
      return;
    }
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: false,
      timeout: 10000,
      maximumAge: 300000,
    });
  });
}

async function reverseGeocode(
  lat: number,
  lon: number,
): Promise<{ city: string | null; country: string | null }> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=10&accept-language=fr`,
      { headers: { 'User-Agent': 'AuroreApp/1.0' } },
    );
    const data = await res.json();
    return {
      city:
        data.address?.city ??
        data.address?.town ??
        data.address?.village ??
        null,
      country: data.address?.country ?? null,
    };
  } catch {
    return { city: null, country: null };
  }
}

function normalize(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[-\s]+/g, ' ');
}

function isHome(city: string): boolean {
  const normalized = normalize(city);
  return HOME_CITIES.some((h) => normalized.includes(normalize(h)));
}

export async function getCurrentLocation(): Promise<LocationInfo | null> {
  try {
    const pos = await getPosition();
    const { latitude, longitude } = pos.coords;
    const { city, country } = await reverseGeocode(latitude, longitude);
    return { city, country, latitude, longitude };
  } catch {
    return null;
  }
}

// Retourne le label à afficher / stocker
export function formatLocation(info: LocationInfo | null): string {
  if (!info?.city) return '';
  if (isHome(info.city)) return '🏠 Maison';
  if (info.country && info.country !== 'France' && info.country !== 'Canada') {
    return `Dehors — ${info.city}, ${info.country}`;
  }
  return `Dehors — ${info.city}`;
}
