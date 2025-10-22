/** @type {import('jest').Config} */
module.exports = {
  testEnvironment: 'node',
  transform: {
    '^.+\\.jsx?$': ['babel-jest', { 
      configFile: './babel.config.cjs',
      targets: { node: 'current' }
    }]
  },
  moduleFileExtensions: ['js', 'mjs', 'cjs', 'jsx', 'json', 'node'],
  testMatch: ['**/tests/**/*.test.js'],
  setupFilesAfterEnv: ['./tests/setup.js'],
  testTimeout: 10000,
  verbose: true,
  forceExit: true,
  clearMocks: true,
  resetMocks: true,
  restoreMocks: true,
  transformIgnorePatterns: [
    '/node_modules/(?!your-module-that-needs-to-be-transformed)/'
  ],
  moduleNameMapper: {
    '^(\\.{1,2}/.*)\\.(m?js|ts)x?$': '$1'
  }
};