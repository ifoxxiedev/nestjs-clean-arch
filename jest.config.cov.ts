import baseConfig from './jest.config'

export default {
  ...baseConfig,

  collectCoverageFrom: ['<rootDir>/src/**/*.ts'],
  coverageDirectory: 'coverage',
  coveragePathIgnorePatterns: ['/node_modules/', '/*.interface.ts/'],
  coverageProvider: 'v8',
  coverageReporters: ['json', 'text', 'lcov', 'clover'],

  coverageThreshold: {
    global: {
      branchs: 10,
      lines: 10,
      functions: 10,
      statements: 10,
    },
  },
}
