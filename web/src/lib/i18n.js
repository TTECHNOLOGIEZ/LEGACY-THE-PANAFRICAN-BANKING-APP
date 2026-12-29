// LEGACY translation foundation. Transaction purposes and account identifiers remain stable IDs.
export const SUPPORTED_LOCALES = ['en', 'de', 'fr'];
export const DEFAULT_LOCALE = 'en';
export const messages = {
  en: { send: 'Send money', business: 'Business transfers', activity: 'Activity', recipients: 'Recipients', account: 'Account', demo: 'Demo environment. No real money is transferred.' },
  de: { send: 'Geld senden', business: 'Geschäftliche Überweisungen', activity: 'Aktivität', recipients: 'Empfänger', account: 'Konto', demo: 'Demo-Umgebung. Es wird kein echtes Geld überwiesen.' },
  fr: { send: 'Envoyer de l’argent', business: 'Transferts professionnels', activity: 'Activité', recipients: 'Bénéficiaires', account: 'Compte', demo: 'Environnement de démonstration. Aucun argent réel n’est transféré.' },
};
export function detectLocale() {
  try {
    const saved = localStorage.getItem('legacy:language')?.toLowerCase();
    if (saved && SUPPORTED_LOCALES.includes(saved)) return saved;
  } catch { /* use browser preference */ }
  const browser = navigator.language?.slice(0, 2).toLowerCase();
  return SUPPORTED_LOCALES.includes(browser) ? browser : DEFAULT_LOCALE;
}
