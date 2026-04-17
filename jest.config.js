/** @type {import('jest').Config} */
module.exports = {
  testEnvironment: 'jsdom',
  transform: {
    '^.+\\.(ts|tsx|js|jsx|mjs|cjs)$': 'babel-jest',
  },
  transformIgnorePatterns: [
    '/node_modules/(?!(@x0k/json-schema-merge|msw|@mswjs|rettime|@open-draft|outvariant|until-async|strict-event-emitter|headers-polyfill|path-to-regexp|is-node-process))',
  ],
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json'],
  moduleDirectories: ['node_modules', 'src'],
  moduleNameMapper: {
    '^hooks$': '<rootDir>/src/store/hooks',
    '^store$': '<rootDir>/src/store/store',
    '^api/(.*)$': '<rootDir>/src/api/$1',
    '^store/(.*)$': '<rootDir>/src/store/$1',
  },
  setupFiles: ['<rootDir>/src/polyfills.js'],
  setupFilesAfterEnv: ['<rootDir>/src/setupTests.ts'],
  testMatch: ['**/__tests__/**/*.[jt]s?(x)', '**/?(*.)+(spec|test).[jt]s?(x)'],
};
