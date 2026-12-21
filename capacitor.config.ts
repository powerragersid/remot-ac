import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.remotac.app',
  appName: 'RemotAC',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  android: {
    backgroundColor: '#F2F4F7',
    allowMixedContent: false,
  },
};

export default config;
