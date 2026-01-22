import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.pekyshop.app',
  appName: 'PekyShop Marketplace',
  webDir: 'public',
  server: {
    androidScheme: 'https',
    url: 'https://marketplace-multivendor-local.vercel.app', // URL Placeholder - Substituir pela Real
    cleartext: true
  }
};

export default config;
