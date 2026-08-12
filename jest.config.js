module.exports = {
  preset: '@react-native/jest-preset',
  setupFiles: ['<rootDir>/jest.setup.js'],
  transformIgnorePatterns: [
    'node_modules/(?!(jest-)?react-native|@react-native(-community)?|@react-navigation|react-redux|@react-native-firebase|@nozbe/watermelondb|@reduxjs/toolkit|immer)'
  ],
};
