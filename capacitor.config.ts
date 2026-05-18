import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.pekyshop.app',
  appName: 'PekyShop Marketplace',
  webDir: 'public',
  server: {
    androidScheme: 'https',
    url: 'https://pekyshop.vercel.app',
    cleartext: true
  }
};

export default config;
