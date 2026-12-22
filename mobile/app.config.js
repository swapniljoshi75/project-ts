/**
 * Adds settings that come from the environment to app.json.
 * EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID → the URL scheme Google Sign-In needs on iOS
 * (the iOS client ID reversed: com.googleusercontent.apps.<id>).
 */
module.exports = ({ config }) => {
  const iosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;
  const plugins = (config.plugins ?? []).map((plugin) => {
    if (plugin !== '@react-native-google-signin/google-signin' || !iosClientId) return plugin;
    const iosUrlScheme = `com.googleusercontent.apps.${iosClientId.replace('.apps.googleusercontent.com', '')}`;
    return [plugin, { iosUrlScheme }];
  });
  return { ...config, plugins };
};
