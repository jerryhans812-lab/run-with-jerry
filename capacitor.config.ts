import type { CapacitorConfig } from '@capacitor/cli';
const config: CapacitorConfig = {
  appId: 'id.runwithjerry.app',
  appName: 'Run With Jerry',
  webDir: 'www',
  bundledWebRuntime: false,
  android: { allowMixedContent: false }
};
export default config;
