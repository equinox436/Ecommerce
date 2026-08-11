// migrate-mongo configuration. Reads the same MONGODB_URI as the app.
require('dotenv').config();

module.exports = {
  mongodb: {
    url: process.env.MONGODB_URI,
    // databaseName is taken from the URI path (e.g. ".../ai-ecommerce") when present.
    databaseName: process.env.MONGODB_DB || undefined,
    options: {},
  },
  migrationsDir: 'migrations',
  changelogCollectionName: 'changelog',
  migrationFileExtension: '.js',
  useFileHash: false,
  moduleSystem: 'commonjs',
};
