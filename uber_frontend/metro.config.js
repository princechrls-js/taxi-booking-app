const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// Support .mjs files (used by some ESM packages)
if (!config.resolver.sourceExts.includes('mjs')) {
  config.resolver.sourceExts.push('mjs');
}

// Force Metro to transpile zustand (which uses import.meta.env in ESM builds)
// so that babel-plugin-transform-import-meta can convert it to process.env
config.transformer = {
  ...config.transformer,
  getTransformOptions: async () => ({
    transform: {
      experimentalImportSupport: false,
      inlineRequires: true,
    },
  }),
};

// Tell Metro NOT to skip these modules when running Babel transforms
// By default Metro skips node_modules, but zustand's ESM build uses import.meta
const zustandPath = path.resolve(__dirname, 'node_modules', 'zustand');
const originalGetTransformFunc = config.transformer?.shouldTransform;

// Override the blockList to ensure zustand is not excluded from transformation
config.resolver.blockList = config.resolver.blockList || [];

// Enable package exports so Metro can resolve CJS entry points when available
config.resolver.unstable_enablePackageExports = true;

// Force Metro to use the 'require' condition (CJS) instead of 'import' (ESM)
// This makes zustand resolve to its CJS build which does NOT use import.meta
config.resolver.unstable_conditionNames = [
  'require',
  'react-native',
  'browser',
  'default',
];

module.exports = config;
