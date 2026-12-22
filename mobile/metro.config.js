// Metro configuration.
// The mobile app reuses the web landing page's sample-wall layout
// (../frontend/src/components/Landing/) and its photos (../frontend/public/wall),
// so Metro also watches those two folders of the web app.
const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const webApp = path.resolve(__dirname, '..', 'frontend');
const config = getDefaultConfig(__dirname);

config.watchFolders = [path.join(webApp, 'src', 'components', 'Landing'), path.join(webApp, 'public', 'wall')];

// Files in those folders resolve their imports (e.g. the asset registry that
// images need) from this app's node_modules.
config.resolver.nodeModulesPaths = [path.join(__dirname, 'node_modules')];

module.exports = config;
