// app.config.js
import 'dotenv/config';

export default {
  expo: {
    name: 'NatureSnap',
    slug: 'NatureSnap',
    version: '1.0.0',
    orientation: 'portrait',
    icon: './assets/icon.png',
    userInterfaceStyle: 'light',
    newArchEnabled: true,

    splash: {
      image: './assets/splash-icon.png',
      resizeMode: 'contain',
      backgroundColor: '#ffffff',
    },

    ios: {
      supportsTablet: true,
      permissions: [
        'CAMERA',
        'ACCESS_FINE_LOCATION',
        'ACCESS_COARSE_LOCATION',
      ],
    },

    android: {
    package: 'com.flaewe.naturesnap',
      permissions: [
        'CAMERA',
        'ACCESS_FINE_LOCATION',
        'ACCESS_COARSE_LOCATION',
      ],
      adaptiveIcon: {
        foregroundImage: './assets/adaptive-icon.png',
        backgroundColor: '#ffffff',
      },
      edgeToEdgeEnabled: true,
      config: {
        googleMaps: {
          apiKey: process.env.GOOGLE_MAPS_API_KEY,
        },
      },
    },

    web: {
      favicon: './assets/favicon.png',
    },

    plugins: [
      'expo-font',
    ],

    // ── EAS ──────────────────────────────────────────────────────
    extra: {
      eas: {
        projectId: '4a89c90b-6560-47ec-b922-b29536a01989',
      },
    },
  },
};