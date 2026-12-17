import { Platform } from 'react-native';

/** Nur im fertigen Web-Build: Der Entwicklungsserver liefert keine sw.js. */
export function registerServiceWorker() {
  if (Platform.OS !== 'web' || __DEV__ || !('serviceWorker' in navigator)) return;
  navigator.serviceWorker.register('/sw.js').catch((error) => {
    console.error('Service Worker nicht registriert:', error);
  });
}
