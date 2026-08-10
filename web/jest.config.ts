import type { Config } from 'jest';
import nextJest from 'next/jest.js';

const createJestConfig = nextJest({ dir: './' });

const config: Config = {
  coverageProvider: 'v8',
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/*.d.ts',
    '!src/types/**',
    '!src/pages/_app.tsx',
    '!src/pages/_document.tsx',
  ],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80,
    },
  },
};

const jestConfig = async (): Promise<Config> => {
  const mergedConfig = await createJestConfig(config)();
  // react-markdown/remark-gfm pull in a long, version-sensitive chain of
  // ESM-only unified/mdast/micromark/hast packages, so rather than hand-list
  // every one of them, transform all of node_modules. next/jest's default
  // transformIgnorePatterns has no allowance for them, so replace it outright
  // rather than appending (Jest ignores a file if it matches ANY pattern in
  // the array).
  mergedConfig.transformIgnorePatterns = [];
  return mergedConfig;
};

export default jestConfig;
