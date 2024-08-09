export default {
  clearMocks: true,
  bail: 0,
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  roots: ['src'],
  testMatch: ['**/?(*.)+(int-spec).[tj]s?(x)'],
  transform: {
    '^.+.(t|j)sx?$': ['@swc/jest'],
  },
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '^@src/(.*)$': '<rootDir>/src/$1',
  },
}
