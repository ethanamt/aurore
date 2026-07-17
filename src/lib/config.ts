export const APP_NAME = 'Aurore';

export const CITIES = {
  left: { name: 'Nantes', timezone: 'Europe/Paris', label: 'Nantes' },
  right: { name: 'Québec', timezone: 'America/Toronto', label: 'Québec' },
} as const;

// Lieux considérés comme "Maison" (comparaison insensible à la casse)
export const HOME_CITIES = [
  'grandchamps des fontaines',
  'grandchamps-des-fontaines',
  'grandchamp des fontaines',
  'treillieres',
  'treillières',
];

export const THOUGHT_LABELS = {
  heyyy: { emoji: '😝', label: 'Heyyy' },
  en_remise: { emoji: '😔', label: "J'suis en remis là" },
  apprecie_fort: { emoji: '🫶🏼', label: 'Jtapprécie fort' },
  tout_va_bien: { emoji: '😓', label: 'Tout va bien ?' },
  manques_sah: { emoji: '🫡', label: 'Tu me manques sah' },
} as const;

export type ThoughtType = keyof typeof THOUGHT_LABELS | 'urgent' | 'custom';
