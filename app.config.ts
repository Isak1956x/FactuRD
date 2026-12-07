import type { ExpoConfig } from "expo/config";

export default ({ config }: { config: ExpoConfig }): ExpoConfig => {
  const googleMapsApiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY?.trim();

  return {
    ...config,
    ios: {
      ...config.ios,
      deploymentTarget: "17.0",
    },
    android: {
      ...config.android,
      ...(googleMapsApiKey
        ? {
            config: {
              googleMaps: {
                apiKey: googleMapsApiKey,
              },
            },
          }
        : {}),
    },
    extra: {
      ...config.extra,
      googleMapsAndroidEnabled: Boolean(googleMapsApiKey),
    },
  };
};
