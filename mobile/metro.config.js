// Metro configuration.
// The mobile app reuses the web landing page's sample-wall layout
// (../src/components/Landing/wallItems.js) and its photos (../public/wall),
// so Metro also watches those two folders of the web app.
const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const repoRoot = path.resolve(__dirname, '..');
const config = getDefaultConfig(__dirname);

config.watchFolders = [path.join(repoRoot, 'src', 'components', 'Landing'), path.join(repoRoot, 'public', 'wall')];

// Files in those folders resolve their imports (e.g. the asset registry that
// images need) from this app's node_modules.
config.resolver.nodeModulesPaths = [path.join(__dirname, 'node_modules')];

module.exports = config;
