module.exports = {
  globDirectory: 'dist/',
  globPatterns: ['**/*.{html,js,json,ico,png,ttf,wav,mp3}'],
  // Expo legt die Schriften unter dist/assets/node_modules ab. Der Standardwert
  // von Workbox ("**/node_modules/**") würde sie aus dem Offline-Cache werfen.
  globIgnores: ['metadata.json', 'sw.js'],
  swDest: 'dist/sw.js',
  skipWaiting: true,
  clientsClaim: true,
  cleanupOutdatedCaches: true,
  navigateFallback: '/index.html',
  sourcemap: false,
  inlineWorkboxRuntime: true,
};
