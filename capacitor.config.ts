import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.sxlghw.meutreino',
  appName: 'Meu Treino',
  webDir: 'www',
  android: {
    // Keep the first Android build fully local/offline-capable.
  },
};

export default config;
